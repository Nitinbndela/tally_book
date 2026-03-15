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

const categories = ['Sales', 'Purchases', 'Other'];

function DuePayableScreen(props) {
    const [entries, setEntries] = useState([]);
    const [showComposer, setShowComposer] = useState(false);
    const [name, setName] = useState('');
    const [contact, setContact] = useState('');
    const [amount, setAmount] = useState('');
    const [type, setType] = useState('Sales');
    const [direction, setDirection] = useState('In');
    const [remarks, setRemarks] = useState('');
    const [status, setStatus] = useState('');

    const currentBookId = props.personals.currentBookId;

    const loadEntries = async () => {
        const data = await dbObject.getDuePayableRecord(currentBookId);
        setEntries(data || []);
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
                summary.due += value;
            }
            if (entry.give === 1) {
                summary.payable += value;
            }
            return summary;
        }, {due: 0, payable: 0});
    }, [entries]);

    const addEntry = async () => {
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
        setType('Sales');
        setDirection('In');
        setRemarks('');
        setShowComposer(false);
        setStatus('Due/payable entry added.');
        await loadEntries();
    };

    return (
        <ScrollView contentContainerStyle={styles.page}>
            <View style={styles.hero}>
                <View>
                    <Text style={styles.title}>Due and payable</Text>
                    <Text style={styles.subtitle}>Keep track of sales, purchases, and other pending balances.</Text>
                </View>

                <Pressable onPress={() => setShowComposer((value) => !value)} style={styles.heroButton}>
                    <Text style={styles.heroButtonText}>{showComposer ? 'Close form' : 'Add entry'}</Text>
                </Pressable>
            </View>

            {showComposer ? (
                <View style={styles.panel}>
                    <Text style={styles.panelTitle}>New due/payable entry</Text>
                    <View style={styles.formRow}>
                        <TextInput value={name} onChangeText={setName} style={styles.inputHalf} placeholder="Customer name" />
                        <TextInput value={contact} onChangeText={setContact} style={styles.inputHalf} placeholder="Phone or reference" />
                    </View>
                    <View style={styles.formRow}>
                        <TextInput value={amount} onChangeText={setAmount} style={styles.inputHalf} placeholder="Amount" keyboardType="numeric" />
                        <TextInput value={remarks} onChangeText={setRemarks} style={styles.inputHalf} placeholder="Remarks" />
                    </View>
                    <View style={styles.optionRow}>
                        {categories.map((option) => (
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
                        {['In', 'Out'].map((option) => (
                            <Pressable
                                key={option}
                                onPress={() => setDirection(option)}
                                style={[styles.optionChip, direction === option && styles.optionChipSelected]}
                            >
                                <Text style={[styles.optionChipText, direction === option && styles.optionChipTextSelected]}>
                                    {option === 'In' ? 'Customer owes you' : 'You owe customer'}
                                </Text>
                            </Pressable>
                        ))}
                    </View>
                    {status ? <Text style={styles.status}>{status}</Text> : null}
                    <Pressable onPress={addEntry} style={styles.primaryButton}>
                        <Text style={styles.primaryButtonText}>Save entry</Text>
                    </Pressable>
                </View>
            ) : null}

            <View style={styles.summaryRow}>
                <View style={[styles.summaryCard, styles.summaryCardGreen]}>
                    <Text style={styles.summaryLabel}>Due to you</Text>
                    <Text style={styles.summaryValue}>{totals.due}</Text>
                </View>
                <View style={[styles.summaryCard, styles.summaryCardRed]}>
                    <Text style={styles.summaryLabel}>Payable by you</Text>
                    <Text style={styles.summaryValue}>{totals.payable}</Text>
                </View>
            </View>

            <View style={styles.panel}>
                <Text style={styles.panelTitle}>Entries</Text>
                {entries.length > 0 ? (
                    entries.map((entry) => (
                        <View key={entry.recordid} style={styles.recordRow}>
                            <View style={styles.recordLeft}>
                                <Text style={styles.recordName}>{entry.name}</Text>
                                <Text style={styles.recordMeta}>{entry.type}</Text>
                                <Text style={styles.recordMeta}>{entry.partner_contact || 'No contact'}</Text>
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
                    <Text style={styles.emptyText}>No due or payable entries yet.</Text>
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
        backgroundColor: '#7c2d12',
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
        color: '#ffedd5',
    },
    heroButton: {
        paddingHorizontal: 18,
        paddingVertical: 12,
        borderRadius: 14,
        backgroundColor: '#ffffff',
    },
    heroButtonText: {
        color: '#7c2d12',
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
        flexWrap: 'wrap',
        marginBottom: 12,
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
        backgroundColor: '#7c2d12',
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
        backgroundColor: '#7c2d12',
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
        width: '48.5%',
        borderRadius: 20,
        padding: 20,
    },
    summaryCardGreen: {
        backgroundColor: '#166534',
    },
    summaryCardRed: {
        backgroundColor: '#991b1b',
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

export default connect(mapStateToProps)(DuePayableScreen);
