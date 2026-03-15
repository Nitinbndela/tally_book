import React, {useEffect, useState} from 'react';
import {Pressable, ScrollView, StyleSheet, Text, TextInput, View} from 'react-native';
import {bindActionCreators} from 'redux';
import {connect} from 'react-redux';
import dbObject from '../components/database/db';
import {setAllActiveBooks} from '../redux/actions/booksDataActions';

function Bin(props) {
    const [trashedBooks, setTrashedBooks] = useState([]);
    const [binState, setBinState] = useState(null);
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [isUnlocked, setIsUnlocked] = useState(false);
    const [status, setStatus] = useState('');

    const loadData = async () => {
        const firstUseData = await dbObject.checkifbinisfirsttime();
        const books = await dbObject.getAllTrashedBooks();
        setBinState(firstUseData.rows._array[0]);
        setTrashedBooks(books || []);
    };

    useEffect(() => {
        loadData();
    }, []);

    const saveBinPassword = async () => {
        if (!password || password !== confirmPassword) {
            setStatus('Passwords must match.');
            return;
        }

        await dbObject.setBinPassword(password);
        setIsUnlocked(true);
        setStatus('Bin password created.');
        await loadData();
    };

    const unlockBin = async () => {
        const isValid = await dbObject.checkBinPassword(password);
        if (isValid === 1) {
            setIsUnlocked(true);
            setStatus('');
            return;
        }
        setStatus('Incorrect bin password.');
    };

    const recoverBook = async (bookId) => {
        await dbObject.removeBookFromTrash(bookId);
        const activeBooks = await dbObject.getAllActiveBooks();
        props.setAllActiveBooks(activeBooks._array);
        setStatus('Book recovered.');
        await loadData();
    };

    const deleteBook = async (bookId) => {
        await dbObject.deleteBookFromTrash(bookId);
        setStatus('Book deleted from bin.');
        await loadData();
    };

    return (
        <ScrollView contentContainerStyle={styles.page}>
            <View style={styles.panel}>
                <Text style={styles.title}>Bin</Text>
                <Text style={styles.subtitle}>Recover or permanently remove books you moved to trash.</Text>

                {binState?.firstuse === 1 ? (
                    <>
                        <Text style={styles.label}>Set bin password</Text>
                        <TextInput value={password} onChangeText={setPassword} style={styles.input} secureTextEntry />
                        <Text style={styles.label}>Confirm password</Text>
                        <TextInput value={confirmPassword} onChangeText={setConfirmPassword} style={styles.input} secureTextEntry />
                        <Pressable onPress={saveBinPassword} style={styles.primaryButton}>
                            <Text style={styles.primaryButtonText}>Save password</Text>
                        </Pressable>
                    </>
                ) : !isUnlocked ? (
                    <>
                        <Text style={styles.label}>Enter bin password</Text>
                        <TextInput value={password} onChangeText={setPassword} style={styles.input} secureTextEntry />
                        <Pressable onPress={unlockBin} style={styles.primaryButton}>
                            <Text style={styles.primaryButtonText}>Unlock bin</Text>
                        </Pressable>
                    </>
                ) : (
                    <>
                        {trashedBooks.length > 0 ? (
                            trashedBooks.map((book) => (
                                <View key={book.id} style={styles.bookRow}>
                                    <View style={styles.bookInfo}>
                                        <Text style={styles.bookName}>{book.name}</Text>
                                        <Text style={styles.bookMeta}>Password protected book</Text>
                                    </View>
                                    <View style={styles.bookActions}>
                                        <Pressable onPress={() => recoverBook(book.id)} style={styles.secondaryButton}>
                                            <Text style={styles.secondaryButtonText}>Recover</Text>
                                        </Pressable>
                                        <Pressable onPress={() => deleteBook(book.id)} style={styles.dangerButton}>
                                            <Text style={styles.dangerButtonText}>Delete</Text>
                                        </Pressable>
                                    </View>
                                </View>
                            ))
                        ) : (
                            <Text style={styles.emptyText}>No books in the bin.</Text>
                        )}
                    </>
                )}

                {status ? <Text style={styles.status}>{status}</Text> : null}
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
        maxWidth: 860,
        alignSelf: 'center',
        backgroundColor: '#ffffff',
        borderRadius: 24,
        padding: 24,
    },
    title: {
        fontSize: 28,
        fontWeight: '700',
        color: '#0f172a',
    },
    subtitle: {
        marginTop: 8,
        marginBottom: 20,
        color: '#64748b',
    },
    label: {
        marginBottom: 8,
        color: '#334155',
        fontWeight: '600',
    },
    input: {
        height: 48,
        borderWidth: 1,
        borderColor: '#cbd5e1',
        borderRadius: 14,
        paddingHorizontal: 14,
        backgroundColor: '#ffffff',
        marginBottom: 16,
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
    bookRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 16,
        borderTopWidth: 1,
        borderTopColor: '#e2e8f0',
    },
    bookInfo: {
        flex: 1,
        paddingRight: 12,
    },
    bookName: {
        fontSize: 16,
        fontWeight: '700',
        color: '#0f172a',
    },
    bookMeta: {
        marginTop: 4,
        color: '#64748b',
    },
    bookActions: {
        flexDirection: 'row',
    },
    secondaryButton: {
        paddingHorizontal: 14,
        paddingVertical: 10,
        borderRadius: 12,
        backgroundColor: '#e0e7ff',
        marginRight: 8,
    },
    secondaryButtonText: {
        color: '#312e81',
        fontWeight: '700',
    },
    dangerButton: {
        paddingHorizontal: 14,
        paddingVertical: 10,
        borderRadius: 12,
        backgroundColor: '#dc2626',
    },
    dangerButtonText: {
        color: '#ffffff',
        fontWeight: '700',
    },
    emptyText: {
        color: '#64748b',
    },
    status: {
        marginTop: 16,
        color: '#166534',
    },
});

const mapStateToProps = (state) => {
    const {personals, booksData} = state;
    return {personals, booksData};
};

const mapDispatchToProps = (dispatch) => bindActionCreators({
    setAllActiveBooks,
}, dispatch);

export default connect(mapStateToProps, mapDispatchToProps)(Bin);
