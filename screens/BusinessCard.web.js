import React, {useEffect, useState} from 'react';
import {Pressable, ScrollView, StyleSheet, Text, View} from 'react-native';
import dbObject from '../components/database/db';

export default function BusinessCard({navigation}) {
    const [cards, setCards] = useState([]);

    const loadCards = async () => {
        const data = await dbObject.getVisitingCard();
        setCards(data._array || []);
    };

    useEffect(() => {
        const unsubscribe = navigation.addListener('focus', loadCards);
        loadCards();
        return unsubscribe;
    }, [navigation]);

    const card = cards[0];

    return (
        <ScrollView contentContainerStyle={styles.page}>
            <View style={styles.hero}>
                <View>
                    <Text style={styles.title}>Business cards</Text>
                    <Text style={styles.subtitle}>Preview the saved business card details used in the web build.</Text>
                </View>

                <Pressable onPress={() => navigation.navigate('BusinessCardEdit')} style={styles.heroButton}>
                    <Text style={styles.heroButtonText}>{card ? 'Edit Card' : 'Create Card'}</Text>
                </Pressable>
            </View>

            {card ? (
                <View style={styles.cardPreview}>
                    <View style={styles.accentBar} />
                    <Text style={styles.businessName}>{card.BUSINESS_NAME}</Text>
                    <Text style={styles.designation}>{card.DESIGNATION || card.BUSINESS_TYPE}</Text>
                    <Text style={styles.ownerName}>{card.USER_NAME}</Text>
                    <Text style={styles.detail}>{card.PH_NO}</Text>
                    <Text style={styles.detail}>{card.EMAIL}</Text>
                    <Text style={styles.detail}>{card.ADDRESS}</Text>

                    {card.GST_NO ? <Text style={styles.footerText}>GST: {card.GST_NO}</Text> : null}
                </View>
            ) : (
                <View style={styles.emptyState}>
                    <Text style={styles.emptyTitle}>No business card saved yet</Text>
                    <Text style={styles.emptyText}>
                        Add your business details to bring this feature back on web.
                    </Text>
                </View>
            )}
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    page: {
        flexGrow: 1,
        padding: 24,
        backgroundColor: '#f8fafc',
    },
    hero: {
        width: '100%',
        maxWidth: 900,
        alignSelf: 'center',
        padding: 24,
        borderRadius: 24,
        backgroundColor: '#312e81',
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 18,
    },
    title: {
        fontSize: 28,
        fontWeight: '700',
        color: '#ffffff',
    },
    subtitle: {
        marginTop: 8,
        color: '#c7d2fe',
        maxWidth: 560,
    },
    heroButton: {
        paddingHorizontal: 18,
        paddingVertical: 12,
        borderRadius: 14,
        backgroundColor: '#ffffff',
    },
    heroButtonText: {
        color: '#312e81',
        fontWeight: '700',
    },
    cardPreview: {
        width: '100%',
        maxWidth: 900,
        alignSelf: 'center',
        backgroundColor: '#ffffff',
        borderRadius: 24,
        padding: 28,
        borderWidth: 1,
        borderColor: '#e2e8f0',
    },
    accentBar: {
        width: 96,
        height: 8,
        borderRadius: 999,
        backgroundColor: '#4e54c8',
        marginBottom: 18,
    },
    businessName: {
        fontSize: 30,
        fontWeight: '700',
        color: '#0f172a',
    },
    designation: {
        marginTop: 8,
        fontSize: 16,
        color: '#4338ca',
        fontWeight: '600',
    },
    ownerName: {
        marginTop: 16,
        fontSize: 20,
        fontWeight: '600',
        color: '#0f172a',
    },
    detail: {
        marginTop: 8,
        color: '#475569',
        fontSize: 16,
    },
    footerText: {
        marginTop: 20,
        color: '#334155',
        fontWeight: '600',
    },
    emptyState: {
        width: '100%',
        maxWidth: 900,
        alignSelf: 'center',
        backgroundColor: '#ffffff',
        borderRadius: 24,
        padding: 28,
        alignItems: 'center',
    },
    emptyTitle: {
        fontSize: 22,
        fontWeight: '700',
        color: '#0f172a',
        marginBottom: 8,
    },
    emptyText: {
        color: '#64748b',
        textAlign: 'center',
    },
});
