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

const formatDate = (value) => {
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? value : parsed.toLocaleString();
};

function CashLedgerScreen(props) {
    const [entries, setEntries] = useState([]);
    const [showComposer, setShowComposer] = useState(false);
    const [name, setName] = useState('');
    const [contact, setContact] = useState('');
    const [amount, setAmount] = useState('');
    const [direction, setDirection] = useState('In');
    const [remarks, setRemarks] = useState('');
    const [status, setStatus] = useState('');

    const currentBookId = props.personals.currentBookId;

    const loadEntries = async () => {
        const [cashIn, cashOut] = await Promise.all([
            dbObject.getCashInTransactions(currentBookId),
            dbObject.getCashOutTransactions(currentBookId),
        ]);

        setEntries([...cashIn, ...cashOut].sort((a, b) => new Date(b.lastupdated) - new Date(a.lastupdated)));
    };

    useEffect(() => {
        const unsubscribe = props.navigation.addListener('focus', loadEntries);
        loadEntries();
        return unsubscribe;
    }, [props.navigation, currentBookId]);

    const totals = useMemo(() => {
        return entries.reduce((summary, entry) => {
            const value = Number(entry.amount) || 0;
            if (entry.take === 1) {
                summary.cashIn += value;
            }
            if (entry.give === 1) {
                summary.cashOut += value;
            }
            summary.balance = summary.cashIn - summary.cashOut;
            return summary;
        }, {cashIn: 0, cashOut: 0, balance: 0});
    }, [entries]);

    const addCashEntry = async () => {
        if (!amount.trim()) {
            setStatus('Amount is required.');
            return;
        }

        await dbObject.addWebRecord({
            book_id: currentBookId,
            partner_contact: contact.trim(),
            name: name.trim() || 'Cash ledger',
            amount: amount.trim(),
            type: 'Cash',
            direction: direction.toLowerCase(),
            remarks: remarks.trim(),
            date: new Date().toISOString(),
        });

        setName('');
        setContact('');
        setAmount('');
        setDirection('In');
        setRemarks('');
        setShowComposer(false);
        setStatus('Cash entry added.');
        await loadEntries();
    };

    return (
        <ScrollView contentContainerStyle={styles.page}>
            <View style={styles.hero}>
                <View>
                    <Text style={styles.title}>Cash ledger</Text>
                    <Text style={styles.subtitle}>Track cash in and cash out without leaving the browser.</Text>
                </View>

                <Pressable onPress={() => setShowComposer((value) => !value)} style={styles.heroButton}>
                    <Text style={styles.heroButtonText}>{showComposer ? 'Close form' : 'Add cash entry'}</Text>
                </Pressable>
            </View>

            {showComposer ? (
                <View style={styles.panel}>
                    <Text style={styles.panelTitle}>New cash entry</Text>
                    <View style={styles.formRow}>
                        <TextInput value={name} onChangeText={setName} style={styles.inputHalf} placeholder="Reference name" />
                        <TextInput value={contact} onChangeText={setContact} style={styles.inputHalf} placeholder="Phone or note" />
                    </View>
                    <View style={styles.formRow}>
                        <TextInput value={amount} onChangeText={setAmount} style={styles.inputHalf} placeholder="Amount" keyboardType="numeric" />
                        <TextInput value={remarks} onChangeText={setRemarks} style={styles.inputHalf} placeholder="Remarks" />
                    </View>
                    <View style={styles.optionRow}>
                        {['In', 'Out'].map((option) => (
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
                    <Pressable onPress={addCashEntry} style={styles.primaryButton}>
                        <Text style={styles.primaryButtonText}>Save cash entry</Text>
                    </Pressable>
                </View>
            ) : null}

            <View style={styles.summaryRow}>
                <View style={[styles.summaryCard, styles.summaryCardGreen]}>
                    <Text style={styles.summaryLabel}>Cash in</Text>
                    <Text style={styles.summaryValue}>{totals.cashIn}</Text>
                </View>
                <View style={[styles.summaryCard, styles.summaryCardRed]}>
                    <Text style={styles.summaryLabel}>Cash out</Text>
                    <Text style={styles.summaryValue}>{totals.cashOut}</Text>
                </View>
                <View style={[styles.summaryCard, styles.summaryCardNeutral]}>
                    <Text style={styles.summaryLabel}>Balance</Text>
                    <Text style={styles.summaryValue}>{totals.balance}</Text>
                </View>
            </View>

            <View style={styles.panel}>
                <Text style={styles.panelTitle}>Ledger entries</Text>
                {entries.length > 0 ? (
                    entries.map((entry) => (
                        <View key={entry.recordid} style={styles.recordRow}>
                            <View style={styles.recordLeft}>
                                <Text style={styles.recordName}>{entry.name}</Text>
                                <Text style={styles.recordMeta}>{entry.partner_contact || 'No reference contact'}</Text>
                                <Text style={styles.recordMeta}>{formatDate(entry.lastupdated)}</Text>
                            </View>
                            <View style={styles.recordRight}>
                                <Text style={[styles.recordAmount, entry.take === 1 ? styles.inAmount : styles.outAmount]}>
                                    {entry.take === 1 ? '+' : '-'}{entry.amount}
                                </Text>
                                {entry.remarks ? <Text style={styles.recordMeta}>{entry.remarks}</Text> : null}
                            </View>
                        </View>
                    ))
                ) : (
                    <Text style={styles.emptyText}>No cash ledger entries yet.</Text>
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
        backgroundColor: '#14532d',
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
        color: '#dcfce7',
    },
    heroButton: {
        paddingHorizontal: 18,
        paddingVertical: 12,
        borderRadius: 14,
        backgroundColor: '#ffffff',
    },
    heroButtonText: {
        color: '#14532d',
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
    optionRow: {
        flexDirection: 'row',
        marginBottom: 12,
    },
    optionChip: {
        paddingHorizontal: 14,
        paddingVertical: 10,
        borderRadius: 999,
        backgroundColor: '#e2e8f0',
        marginRight: 8,
    },
    optionChipSelected: {
        backgroundColor: '#14532d',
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
        backgroundColor: '#14532d',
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
        backgroundColor: '#166534',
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

export default connect(mapStateToProps)(CashLedgerScreen);
