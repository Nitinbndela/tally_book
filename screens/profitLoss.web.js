import React, {useEffect, useMemo, useState} from 'react';
import {Pressable, ScrollView, StyleSheet, Text, TextInput, View} from 'react-native';
import dbObject from '../components/database/db';

const parseDateInput = (value) => {
    if (!value) {
        return null;
    }
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
};

export default function profitLoss(props) {
    const [records, setRecords] = useState([]);
    const [currentBookId, setCurrentBookId] = useState(props.route.params?.currentBookId || props.route.params?.currentBook || 0);
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');

    useEffect(() => {
        const loadRecords = async () => {
            const resolvedBookId =
                props.route.params?.currentBookId ||
                props.route.params?.currentBook ||
                (await dbObject.getCurrentBook());

            setCurrentBookId(resolvedBookId);
            const data = await dbObject.getRecord(resolvedBookId);
            setRecords(data || []);
        };

        loadRecords();
    }, [props.route.params]);

    const visibleRecords = useMemo(() => {
        const start = parseDateInput(startDate);
        const end = parseDateInput(endDate);

        return records.filter((record) => {
            const value = new Date(record.lastupdated || record.date);
            if (Number.isNaN(value.getTime())) {
                return false;
            }
            if (start && value < start) {
                return false;
            }
            if (end && value > end) {
                return false;
            }
            return true;
        });
    }, [records, startDate, endDate]);

    const totals = useMemo(() => {
        const summary = {
            sales: 0,
            purchases: 0,
            income: 0,
            expenses: 0,
            grossProfit: 0,
            netProfitLoss: 0,
        };

        visibleRecords.forEach((record) => {
            const amount = Number(record.amount) || 0;
            if (record.type === 'Sales') {
                summary.sales += amount;
            }
            if (record.type === 'Purchases') {
                summary.purchases += amount;
            }
            if (record.type === 'Income') {
                summary.income += amount;
            }
            if (record.type === 'Expenses') {
                summary.expenses += amount;
            }
        });

        summary.grossProfit = summary.sales - summary.purchases;
        summary.netProfitLoss = summary.grossProfit + summary.income - summary.expenses;
        return summary;
    }, [visibleRecords]);

    return (
        <ScrollView contentContainerStyle={styles.page}>
            <View style={styles.hero}>
                <Text style={styles.title}>Profit and loss</Text>
                <Text style={styles.subtitle}>See totals from your saved Sales, Purchases, Income, and Expenses records.</Text>
            </View>

            <View style={styles.panel}>
                <Text style={styles.panelTitle}>Date range</Text>
                <View style={styles.formRow}>
                    <TextInput value={startDate} onChangeText={setStartDate} style={styles.inputHalf} placeholder="Start date (YYYY-MM-DD)" />
                    <TextInput value={endDate} onChangeText={setEndDate} style={styles.inputHalf} placeholder="End date (YYYY-MM-DD)" />
                </View>
                <Pressable onPress={() => { setStartDate(''); setEndDate(''); }} style={styles.secondaryButton}>
                    <Text style={styles.secondaryButtonText}>Clear filters</Text>
                </Pressable>
            </View>

            <View style={styles.metricGrid}>
                <View style={[styles.metricCard, styles.blueCard]}>
                    <Text style={styles.metricLabel}>Sales</Text>
                    <Text style={styles.metricValue}>{totals.sales}</Text>
                </View>
                <View style={[styles.metricCard, styles.orangeCard]}>
                    <Text style={styles.metricLabel}>Purchases</Text>
                    <Text style={styles.metricValue}>{totals.purchases}</Text>
                </View>
                <View style={[styles.metricCard, styles.greenCard]}>
                    <Text style={styles.metricLabel}>Income</Text>
                    <Text style={styles.metricValue}>{totals.income}</Text>
                </View>
                <View style={[styles.metricCard, styles.redCard]}>
                    <Text style={styles.metricLabel}>Expenses</Text>
                    <Text style={styles.metricValue}>{totals.expenses}</Text>
                </View>
            </View>

            <View style={styles.summaryPanel}>
                <View style={styles.summaryRow}>
                    <Text style={styles.summaryLabel}>Gross profit</Text>
                    <Text style={styles.summaryValue}>{totals.grossProfit}</Text>
                </View>
                <View style={styles.summaryRow}>
                    <Text style={styles.summaryLabel}>Net profit / loss</Text>
                    <Text style={styles.summaryValue}>{totals.netProfitLoss}</Text>
                </View>
                <Text style={styles.summaryHint}>
                    Add entries from All Records or Due and Payable to feed this report.
                </Text>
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
    hero: {
        width: '100%',
        maxWidth: 1000,
        alignSelf: 'center',
        borderRadius: 24,
        padding: 24,
        backgroundColor: '#1d4ed8',
        marginBottom: 18,
    },
    title: {
        fontSize: 28,
        fontWeight: '700',
        color: '#ffffff',
    },
    subtitle: {
        marginTop: 8,
        color: '#dbeafe',
    },
    panel: {
        width: '100%',
        maxWidth: 1000,
        alignSelf: 'center',
        backgroundColor: '#ffffff',
        borderRadius: 24,
        padding: 20,
        marginBottom: 18,
    },
    panelTitle: {
        fontSize: 20,
        fontWeight: '700',
        color: '#0f172a',
        marginBottom: 14,
    },
    formRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 12,
    },
    inputHalf: {
        width: '48.5%',
        height: 48,
        borderWidth: 1,
        borderColor: '#cbd5e1',
        borderRadius: 14,
        paddingHorizontal: 14,
        backgroundColor: '#ffffff',
    },
    secondaryButton: {
        height: 46,
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#e2e8f0',
    },
    secondaryButtonText: {
        color: '#334155',
        fontWeight: '700',
    },
    metricGrid: {
        width: '100%',
        maxWidth: 1000,
        alignSelf: 'center',
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        marginBottom: 18,
    },
    metricCard: {
        width: '48.5%',
        borderRadius: 20,
        padding: 20,
        marginBottom: 14,
    },
    blueCard: {
        backgroundColor: '#1d4ed8',
    },
    orangeCard: {
        backgroundColor: '#c2410c',
    },
    greenCard: {
        backgroundColor: '#15803d',
    },
    redCard: {
        backgroundColor: '#b91c1c',
    },
    metricLabel: {
        color: '#dbeafe',
        marginBottom: 8,
    },
    metricValue: {
        color: '#ffffff',
        fontSize: 28,
        fontWeight: '700',
    },
    summaryPanel: {
        width: '100%',
        maxWidth: 1000,
        alignSelf: 'center',
        backgroundColor: '#ffffff',
        borderRadius: 24,
        padding: 20,
    },
    summaryRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: 12,
        borderTopWidth: 1,
        borderTopColor: '#e2e8f0',
    },
    summaryLabel: {
        color: '#334155',
        fontWeight: '600',
    },
    summaryValue: {
        color: '#0f172a',
        fontWeight: '700',
        fontSize: 20,
    },
    summaryHint: {
        marginTop: 16,
        color: '#64748b',
    },
});
