import React, {useEffect, useState} from 'react';
import {
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import {bindActionCreators} from 'redux';
import {connect} from 'react-redux';
import Header from '../navigation/shared/header';
import dbObject from '../components/database/db';

function HomeScreen(props) {
    const [contacts, setContacts] = useState([]);
    const [giveAmount, setGiveAmount] = useState(0);
    const [takeAmount, setTakeAmount] = useState(0);

    useEffect(() => {
        const loadData = async () => {
            const currentBookId = props.personals.currentBookId;

            if (!currentBookId) {
                setContacts([]);
                setGiveAmount(0);
                setTakeAmount(0);
                return;
            }

            const [existingContacts, totalGive, totalTake] = await Promise.all([
                dbObject.getExistingContacts(currentBookId),
                dbObject.getSumOfAllGreen(currentBookId),
                dbObject.getSumOfAllRed(currentBookId),
            ]);

            setContacts(existingContacts || []);
            setGiveAmount(totalGive || 0);
            setTakeAmount(totalTake || 0);
        };

        loadData();
        const unsubscribe = props.navigation.addListener('focus', loadData);

        return () => {
            unsubscribe();
        };
    }, [props.navigation, props.personals.currentBookId, props.booksData.existingCustomers]);

    return (
        <View style={styles.page}>
            <Header navigation={props.navigation} />

            <ScrollView contentContainerStyle={styles.content}>
                <View style={styles.quickActions}>
                    <Pressable onPress={() => props.navigation.navigate('ViewReportScreen', {all: 1})} style={styles.quickActionButton}>
                        <Text style={styles.quickActionText}>Add Record</Text>
                    </Pressable>
                    <Pressable onPress={() => props.navigation.navigate('CashLedgerScreen')} style={styles.quickActionButton}>
                        <Text style={styles.quickActionText}>Cash Ledger</Text>
                    </Pressable>
                    <Pressable onPress={() => props.navigation.navigate('BusinessCard')} style={styles.quickActionButton}>
                        <Text style={styles.quickActionText}>Business Card</Text>
                    </Pressable>
                </View>

                <View style={styles.cardGrid}>
                    <View style={[styles.summaryCard, styles.summaryCardBlue]}>
                        <Text style={styles.summaryLabel}>You will give</Text>
                        <Text style={styles.summaryValue}>{giveAmount}</Text>
                    </View>

                    <View style={[styles.summaryCard, styles.summaryCardAmber]}>
                        <Text style={styles.summaryLabel}>You will get</Text>
                        <Text style={styles.summaryValue}>{takeAmount}</Text>
                    </View>
                </View>

                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>Customers</Text>
                        <Text style={styles.sectionMeta}>{contacts.length} total</Text>
                    </View>

                    {contacts.length > 0 ? (
                        contacts.map((contact, index) => (
                            <View key={`${contact.contact || 'contact'}-${index}`} style={styles.contactRow}>
                                <View style={styles.contactBadge}>
                                    <Text style={styles.contactBadgeText}>
                                        {(contact.name || contact.contact || '?').substring(0, 1).toUpperCase()}
                                    </Text>
                                </View>
                                <View style={styles.contactBody}>
                                    <Text style={styles.contactName}>{contact.name || 'Unnamed contact'}</Text>
                                    <Text style={styles.contactMeta}>{contact.contact || 'No number available'}</Text>
                                </View>
                            </View>
                        ))
                    ) : (
                        <View style={styles.emptyState}>
                            <Text style={styles.emptyTitle}>No customers yet</Text>
                            <Text style={styles.emptyText}>
                                The web build is stable now, but customer creation flows are still pared back to keep the browser responsive.
                            </Text>
                            <Pressable onPress={() => props.navigation.navigate('WelcomeScreen')} style={styles.secondaryButton}>
                                <Text style={styles.secondaryButtonText}>Create another book</Text>
                            </Pressable>
                        </View>
                    )}
                </View>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    page: {
        flex: 1,
        backgroundColor: '#eef2ff',
    },
    content: {
        padding: 18,
        paddingBottom: 32,
    },
    quickActions: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 18,
    },
    quickActionButton: {
        width: '31.5%',
        borderRadius: 16,
        backgroundColor: '#ffffff',
        paddingVertical: 14,
        alignItems: 'center',
    },
    quickActionText: {
        color: '#312e81',
        fontWeight: '700',
        fontSize: 13,
    },
    cardGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        marginBottom: 18,
    },
    summaryCard: {
        width: '48.5%',
        minHeight: 120,
        borderRadius: 20,
        padding: 18,
    },
    summaryCardBlue: {
        backgroundColor: '#312e81',
    },
    summaryCardAmber: {
        backgroundColor: '#b45309',
    },
    summaryLabel: {
        color: '#e0e7ff',
        fontSize: 14,
        marginBottom: 12,
    },
    summaryValue: {
        color: '#ffffff',
        fontSize: 30,
        fontWeight: '700',
    },
    section: {
        borderRadius: 22,
        backgroundColor: '#ffffff',
        padding: 18,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 14,
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: '700',
        color: '#0f172a',
    },
    sectionMeta: {
        color: '#64748b',
    },
    contactRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        borderTopWidth: 1,
        borderTopColor: '#e2e8f0',
    },
    contactBadge: {
        width: 42,
        height: 42,
        borderRadius: 21,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#dbeafe',
        marginRight: 12,
    },
    contactBadgeText: {
        color: '#1d4ed8',
        fontWeight: '700',
    },
    contactBody: {
        flex: 1,
    },
    contactName: {
        fontSize: 16,
        fontWeight: '600',
        color: '#0f172a',
    },
    contactMeta: {
        marginTop: 4,
        color: '#64748b',
    },
    emptyState: {
        paddingTop: 8,
    },
    emptyTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#0f172a',
        marginBottom: 8,
    },
    emptyText: {
        color: '#475569',
        lineHeight: 22,
    },
    secondaryButton: {
        alignSelf: 'flex-start',
        marginTop: 16,
        paddingHorizontal: 14,
        paddingVertical: 12,
        borderRadius: 12,
        backgroundColor: '#e0e7ff',
    },
    secondaryButtonText: {
        color: '#312e81',
        fontWeight: '700',
    },
});

const mapStateToProps = (state) => {
    const {personals, booksData} = state;
    return {personals, booksData};
};

const mapDispatchToProps = (dispatch) => bindActionCreators({}, dispatch);

export default connect(mapStateToProps, mapDispatchToProps)(HomeScreen);
