import React, {useEffect, useState} from 'react';
import {Pressable, ScrollView, StyleSheet, Text, View} from 'react-native';
import dbObject from '../components/database/db';

const formatDate = (value) => {
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? value : parsed.toLocaleString();
};

export default function EntryDetails({navigation, route}) {
    const [record, setRecord] = useState(null);

    useEffect(() => {
        const loadRecord = async () => {
            const data = await dbObject.getRecordById(route.params?.recordId);
            setRecord(data);
        };

        loadRecord();
    }, [route.params]);

    const removeRecord = async () => {
        if (!record) {
            return;
        }

        await dbObject.removeWebRecord(record.recordid);
        navigation.goBack();
    };

    if (!record) {
        return (
            <View style={styles.emptyState}>
                <Text style={styles.title}>Record not found</Text>
            </View>
        );
    }

    return (
        <ScrollView contentContainerStyle={styles.page}>
            <View style={styles.panel}>
                <Text style={styles.title}>{record.name}</Text>
                <Text style={styles.subtitle}>{record.type} entry</Text>

                <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Amount</Text>
                    <Text style={[styles.detailValue, record.take === 1 ? styles.inAmount : styles.outAmount]}>
                        {record.take === 1 ? '+' : '-'}{record.amount}
                    </Text>
                </View>

                <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Direction</Text>
                    <Text style={styles.detailValue}>{record.take === 1 ? 'Money in' : 'Money out'}</Text>
                </View>

                <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Contact</Text>
                    <Text style={styles.detailValue}>{record.partner_contact || 'No contact provided'}</Text>
                </View>

                <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Date</Text>
                    <Text style={styles.detailValue}>{formatDate(record.lastupdated || record.date)}</Text>
                </View>

                <View style={styles.detailBlock}>
                    <Text style={styles.detailLabel}>Remarks</Text>
                    <Text style={styles.detailValue}>{record.remarks || 'No remarks added.'}</Text>
                </View>

                <View style={styles.actions}>
                    <Pressable onPress={() => navigation.goBack()} style={styles.secondaryButton}>
                        <Text style={styles.secondaryButtonText}>Back</Text>
                    </Pressable>

                    <Pressable onPress={removeRecord} style={styles.dangerButton}>
                        <Text style={styles.dangerButtonText}>Delete record</Text>
                    </Pressable>
                </View>
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    page: {
        flexGrow: 1,
        padding: 24,
        backgroundColor: '#f8fafc',
    },
    panel: {
        width: '100%',
        maxWidth: 760,
        alignSelf: 'center',
        backgroundColor: '#ffffff',
        borderRadius: 24,
        padding: 24,
    },
    emptyState: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
        backgroundColor: '#f8fafc',
    },
    title: {
        fontSize: 28,
        fontWeight: '700',
        color: '#0f172a',
    },
    subtitle: {
        marginTop: 8,
        color: '#64748b',
        marginBottom: 16,
    },
    detailRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: 14,
        borderTopWidth: 1,
        borderTopColor: '#e2e8f0',
    },
    detailBlock: {
        paddingVertical: 14,
        borderTopWidth: 1,
        borderTopColor: '#e2e8f0',
    },
    detailLabel: {
        color: '#64748b',
        fontWeight: '600',
    },
    detailValue: {
        color: '#0f172a',
        fontWeight: '600',
        maxWidth: '65%',
        textAlign: 'right',
    },
    inAmount: {
        color: '#15803d',
    },
    outAmount: {
        color: '#dc2626',
    },
    actions: {
        marginTop: 18,
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    secondaryButton: {
        width: '48.5%',
        height: 48,
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#e2e8f0',
    },
    secondaryButtonText: {
        color: '#334155',
        fontWeight: '700',
    },
    dangerButton: {
        width: '48.5%',
        height: 48,
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#dc2626',
    },
    dangerButtonText: {
        color: '#ffffff',
        fontWeight: '700',
    },
});
