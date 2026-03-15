import React, {useEffect, useMemo, useState} from 'react';
import {
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';
import {connect} from 'react-redux';
import dbObject from '../components/database/db';

const typeOptions = ['All', 'Cash', 'Sales', 'Purchases', 'Income', 'Expenses', 'Other'];
const directionOptions = ['All', 'In', 'Out'];

const formatDate = (value) => {
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? value : parsed.toLocaleString();
};

function ViewReportScreen(props) {
    const [records, setRecords] = useState([]);
    const [search, setSearch] = useState('');
    const [typeFilter, setTypeFilter] = useState('All');
    const [directionFilter, setDirectionFilter] = useState('All');
    const [showComposer, setShowComposer] = useState(false);
    const [name, setName] = useState('');
    const [contact, setContact] = useState('');
    const [amount, setAmount] = useState('');
    const [type, setType] = useState('Cash');
    const [direction, setDirection] = useState('In');
    const [remarks, setRemarks] = useState('');
    const [status, setStatus] = useState('');

    const currentBookId = props.personals.currentBookId;

    const loadRecords = async () => {
        const data = await dbObject.getRecord(currentBookId);
        setRecords(data || []);
    };

    useEffect(() => {
        const unsubscribe = props.navigation.addListener('focus', loadRecords);
        loadRecords();
        return unsubscribe;
    }, [props.navigation, currentBookId]);

    const filteredRecords = useMemo(() => {
        return records.filter((record) => {
            const haystack = `${record.name} ${record.partner_contact} ${record.remarks}`.toLowerCase();
            const matchesSearch = haystack.includes(search.trim().toLowerCase());
            const matchesType = typeFilter === 'All' || record.type === typeFilter;
            const matchesDirection =
                directionFilter === 'All' ||
                (directionFilter === 'In' && record.take === 1) ||
                (directionFilter === 'Out' && record.give === 1);

            return matchesSearch && matchesType && matchesDirection;
        });
    }, [records, search, typeFilter, directionFilter]);

    const totals = useMemo(() => {
        return filteredRecords.reduce((summary, record) => {
            const value = Number(record.amount) || 0;
            if (record.take === 1) {
                summary.totalIn += value;
            }
            if (record.give === 1) {
                summary.totalOut += value;
            }
            summary.net = summary.totalIn - summary.totalOut;
            return summary;
        }, {totalIn: 0, totalOut: 0, net: 0});
    }, [filteredRecords]);

    const addRecord = async () => {
        if (!name.trim() || !amount.trim()) {
            setStatus('Customer name and amount are required.');
            return;
        }

        await dbObject.addWebRecord({
            book_id: currentBookId,
            partner_contact: contact.trim(),
            name: name.trim(),
            amount: amount.trim(),
            type,
            direction: direction.toLowerCase(),
            remarks: remarks.trim(),
            date: new Date().toISOString(),
        });

        setName('');
        setContact('');
        setAmount('');
        setType('Cash');
        setDirection('In');
        setRemarks('');
        setShowComposer(false);
        setStatus('Record added.');
        await loadRecords();
    };

    return (
        <ScrollView contentContainerStyle={styles.page}>
            <View style={styles.hero}>
                <View>
                    <Text style={styles.title}>All records</Text>
                    <Text style={styles.subtitle}>Search, review, and add entries that feed the rest of the web tools.</Text>
                </View>

                <Pressable onPress={() => setShowComposer((value) => !value)} style={styles.heroButton}>
                    <Text style={styles.heroButtonText}>{showComposer ? 'Close form' : 'Add record'}</Text>
                </Pressable>
            </View>

            {showComposer ? (
                <View style={styles.panel}>
                    <Text style={styles.panelTitle}>New entry</Text>

                    <View style={styles.formRow}>
                        <TextInput value={name} onChangeText={setName} style={styles.inputHalf} placeholder="Customer name" />
                        <TextInput value={contact} onChangeText={setContact} style={styles.inputHalf} placeholder="Phone or reference" />
                    </View>

                    <View style={styles.formRow}>
                        <TextInput value={amount} onChangeText={setAmount} style={styles.inputHalf} placeholder="Amount" keyboardType="numeric" />
                        <TextInput value={remarks} onChangeText={setRemarks} style={styles.inputHalf} placeholder="Remarks" />
                    </View>

                    <View style={styles.optionRow}>
                        {typeOptions.slice(1).map((option) => (
                            <Pressable
                                key={option}
                                onPress={() => setType(option)}
                                style={[styles.optionChip, type === option && styles.optionChipSelected]}
                            >
                                <Text style={[styles.optionChipText, type === option && styles.optionChipTextSelected]}>
                                    {option}
                                </Text>
                            </Pressable>
                        ))}
                    </View>

                    <View style={styles.optionRow}>
                        {directionOptions.slice(1).map((option) => (
                            <Pressable
                                key={option}
                                onPress={() => setDirection(option)}
                                style={[styles.optionChip, direction === option && styles.optionChipSelected]}
                            >
                                <Text style={[styles.optionChipText, direction === option && styles.optionChipTextSelected]}>
                                    {option}
                                </Text>
                            </Pressable>
                        ))}
                    </View>

                    {status ? <Text style={styles.status}>{status}</Text> : null}

                    <Pressable onPress={addRecord} style={styles.primaryButton}>
                        <Text style={styles.primaryButtonText}>Save record</Text>
                    </Pressable>
                </View>
            ) : null}

            <View style={styles.panel}>
                <Text style={styles.panelTitle}>Filters</Text>
                <TextInput value={search} onChangeText={setSearch} style={styles.input} placeholder="Search customer, phone, or remark" />

                <View style={styles.optionRow}>
                    {typeOptions.map((option) => (
                        <Pressable
                            key={option}
                            onPress={() => setTypeFilter(option)}
                            style={[styles.optionChip, typeFilter === option && styles.optionChipSelected]}
                        >
                            <Text style={[styles.optionChipText, typeFilter === option && styles.optionChipTextSelected]}>
                                {option}
                            </Text>
                        </Pressable>
                    ))}
                </View>

                <View style={styles.optionRow}>
                    {directionOptions.map((option) => (
                        <Pressable
                            key={option}
                            onPress={() => setDirectionFilter(option)}
                            style={[styles.optionChip, directionFilter === option && styles.optionChipSelected]}
                        >
                            <Text style={[styles.optionChipText, directionFilter === option && styles.optionChipTextSelected]}>
                                {option}
                            </Text>
                        </Pressable>
                    ))}
                </View>
            </View>

            <View style={styles.summaryRow}>
                <View style={[styles.summaryCard, styles.summaryCardGreen]}>
                    <Text style={styles.summaryLabel}>Money in</Text>
                    <Text style={styles.summaryValue}>{totals.totalIn}</Text>
                </View>

                <View style={[styles.summaryCard, styles.summaryCardRed]}>
                    <Text style={styles.summaryLabel}>Money out</Text>
                    <Text style={styles.summaryValue}>{totals.totalOut}</Text>
                </View>

                <View style={[styles.summaryCard, styles.summaryCardNeutral]}>
                    <Text style={styles.summaryLabel}>Net</Text>
                    <Text style={styles.summaryValue}>{totals.net}</Text>
                </View>
            </View>

            <View style={styles.panel}>
                <Text style={styles.panelTitle}>Entries</Text>
                {filteredRecords.length > 0 ? (
                    filteredRecords.map((record) => (
                        <Pressable
                            key={record.recordid}
                            onPress={() => props.navigation.navigate('EntryDetails', {recordId: record.recordid})}
                            style={styles.recordRow}
                        >
                            <View style={styles.recordLeft}>
                                <Text style={styles.recordName}>{record.name}</Text>
                                <Text style={styles.recordMeta}>
                                    {record.type} · {record.partner_contact || 'No contact'}
                                </Text>
                                <Text style={styles.recordMeta}>{formatDate(record.lastupdated || record.date)}</Text>
                            </View>

                            <View style={styles.recordRight}>
                                <Text style={[styles.recordAmount, record.take === 1 ? styles.inAmount : styles.outAmount]}>
                                    {record.take === 1 ? '+' : '-'}{record.amount}
                                </Text>
                                {record.remarks ? <Text style={styles.recordMeta}>{record.remarks}</Text> : null}
                            </View>
                        </Pressable>
                    ))
                ) : (
                    <Text style={styles.emptyText}>No records found. Add one to unlock reports, ledger, and profit/loss.</Text>
                )}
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
        maxWidth: 1100,
        alignSelf: 'center',
        borderRadius: 24,
        padding: 24,
        backgroundColor: '#4e54c8',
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
        color: '#dbeafe',
        maxWidth: 650,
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
    panel: {
        width: '100%',
        maxWidth: 1100,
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
    input: {
        height: 48,
        borderWidth: 1,
        borderColor: '#cbd5e1',
        borderRadius: 14,
        paddingHorizontal: 14,
        backgroundColor: '#ffffff',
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
    formRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 12,
    },
    optionRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        marginBottom: 8,
    },
    optionChip: {
        paddingHorizontal: 14,
        paddingVertical: 10,
        borderRadius: 999,
        backgroundColor: '#e2e8f0',
        marginRight: 8,
        marginBottom: 8,
    },
    optionChipSelected: {
        backgroundColor: '#312e81',
    },
    optionChipText: {
        color: '#334155',
        fontWeight: '600',
    },
    optionChipTextSelected: {
        color: '#ffffff',
    },
    status: {
        color: '#166534',
        marginBottom: 12,
    },
    primaryButton: {
        height: 48,
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#4e54c8',
    },
    primaryButtonText: {
        color: '#ffffff',
        fontWeight: '700',
    },
    summaryRow: {
        width: '100%',
        maxWidth: 1100,
        alignSelf: 'center',
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 18,
    },
    summaryCard: {
        width: '32%',
        borderRadius: 20,
        padding: 20,
    },
    summaryCardGreen: {
        backgroundColor: '#14532d',
    },
    summaryCardRed: {
        backgroundColor: '#991b1b',
    },
    summaryCardNeutral: {
        backgroundColor: '#1e293b',
    },
    summaryLabel: {
        color: '#e2e8f0',
        marginBottom: 8,
    },
    summaryValue: {
        color: '#ffffff',
        fontSize: 28,
        fontWeight: '700',
    },
    recordRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: 16,
        borderTopWidth: 1,
        borderTopColor: '#e2e8f0',
    },
    recordLeft: {
        flex: 1,
        paddingRight: 12,
    },
    recordRight: {
        alignItems: 'flex-end',
    },
    recordName: {
        fontSize: 16,
        fontWeight: '600',
        color: '#0f172a',
    },
    recordMeta: {
        marginTop: 4,
        color: '#64748b',
    },
    recordAmount: {
        fontSize: 20,
        fontWeight: '700',
    },
    inAmount: {
        color: '#15803d',
    },
    outAmount: {
        color: '#dc2626',
    },
    emptyText: {
        color: '#64748b',
    },
});

const mapStateToProps = (state) => {
    const {personals, booksData} = state;
    return {personals, booksData};
};

export default connect(mapStateToProps)(ViewReportScreen);
