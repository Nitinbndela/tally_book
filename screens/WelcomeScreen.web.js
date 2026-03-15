import React, {useMemo, useState} from 'react';
import {
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';
import {bindActionCreators} from 'redux';
import {connect} from 'react-redux';
import dbObject from '../components/database/db';
import storeObject from '../store/store';
import {
    setCurrentBookData,
    setCurrentBookId,
} from '../redux/actions/personalsActions';
import {
    setAllActiveBooks,
    setExistingCustomers,
} from '../redux/actions/booksDataActions';

function WelcomeScreen(props) {
    const [bookName, setBookName] = useState('');
    const [errorMessage, setErrorMessage] = useState('');
    const [isSaving, setIsSaving] = useState(false);

    const existingBooks = useMemo(() => props.booksData.allActiveBooks || [], [props.booksData.allActiveBooks]);

    const createBook = async () => {
        const trimmedBookName = (bookName || '').trim();

        if (!trimmedBookName) {
            setErrorMessage('Enter a book name to continue.');
            return;
        }

        setIsSaving(true);
        setErrorMessage('');

        try {
            await dbObject.addBook(trimmedBookName, '1');

            const books = await dbObject.getAllActiveBooks();
            const createdBook = books._array[books.length - 1];
            const existingCustomers = await dbObject.getExistingContacts(createdBook.id);

            storeObject.setCurrentBook(createdBook.id);
            storeObject.setCurrentBookData(createdBook);
            storeObject.setAllActiveBooks(books._array);
            storeObject.setExistingCustomers(existingCustomers);

            props.setCurrentBookId(createdBook.id);
            props.setCurrentBookData(createdBook);
            props.setAllActiveBooks(books._array);
            props.setExistingCustomers(existingCustomers);

            await dbObject.setCurrentBook(createdBook.id);
            props.navigation.navigate('Root');
        } catch (error) {
            setErrorMessage(error.toString());
        } finally {
            setIsSaving(false);
        }
    };

    const openExistingBook = async (book) => {
        const existingCustomers = await dbObject.getExistingContacts(book.id);

        storeObject.setCurrentBook(book.id);
        storeObject.setCurrentBookData(book);
        storeObject.setExistingCustomers(existingCustomers);

        props.setCurrentBookId(book.id);
        props.setCurrentBookData(book);
        props.setExistingCustomers(existingCustomers);

        await dbObject.setCurrentBook(book.id);
        props.navigation.navigate('Root');
    };

    return (
        <ScrollView contentContainerStyle={styles.page}>
            <View style={styles.panel}>
                <Text style={styles.title}>Add a new book</Text>
                <Text style={styles.subtitle}>
                    Create a browser-safe book workspace so you can continue using the app without the page freezing.
                </Text>

                <Text style={styles.label}>Book name</Text>
                <TextInput
                    value={bookName}
                    onChangeText={setBookName}
                    placeholder="My shop book"
                    style={styles.input}
                />

                {errorMessage ? <Text style={styles.errorText}>{errorMessage}</Text> : null}

                <Pressable onPress={createBook} style={[styles.primaryButton, isSaving && styles.primaryButtonDisabled]}>
                    <Text style={styles.primaryButtonText}>
                        {isSaving ? 'Creating book...' : 'Get Started'}
                    </Text>
                </Pressable>

                {existingBooks.length > 0 ? (
                    <View style={styles.bookListSection}>
                        <Text style={styles.sectionTitle}>Existing books</Text>
                        {existingBooks.map((book) => (
                            <Pressable
                                key={book.id}
                                onPress={() => openExistingBook(book)}
                                style={styles.bookCard}
                            >
                                <Text style={styles.bookName}>{book.name}</Text>
                                <Text style={styles.bookMeta}>Open this book</Text>
                            </Pressable>
                        ))}
                    </View>
                ) : null}
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    page: {
        flexGrow: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
        backgroundColor: '#f8fafc',
    },
    panel: {
        width: '100%',
        maxWidth: 760,
        borderRadius: 24,
        backgroundColor: '#ffffff',
        padding: 24,
        shadowColor: '#0f172a',
        shadowOffset: {width: 0, height: 10},
        shadowOpacity: 0.08,
        shadowRadius: 18,
        elevation: 4,
    },
    title: {
        fontSize: 28,
        fontWeight: '700',
        color: '#0f172a',
    },
    subtitle: {
        marginTop: 8,
        marginBottom: 20,
        fontSize: 15,
        color: '#475569',
    },
    label: {
        fontSize: 14,
        fontWeight: '600',
        color: '#334155',
        marginBottom: 8,
    },
    input: {
        height: 50,
        borderRadius: 14,
        borderWidth: 1,
        borderColor: '#cbd5e1',
        backgroundColor: '#ffffff',
        paddingHorizontal: 14,
        fontSize: 16,
    },
    errorText: {
        marginTop: 10,
        color: '#dc2626',
    },
    primaryButton: {
        marginTop: 18,
        height: 50,
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#4e54c8',
    },
    primaryButtonDisabled: {
        opacity: 0.75,
    },
    primaryButtonText: {
        color: '#ffffff',
        fontSize: 16,
        fontWeight: '700',
    },
    bookListSection: {
        marginTop: 28,
        paddingTop: 20,
        borderTopWidth: 1,
        borderTopColor: '#e2e8f0',
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: '#0f172a',
        marginBottom: 12,
    },
    bookCard: {
        borderWidth: 1,
        borderColor: '#dbeafe',
        backgroundColor: '#eff6ff',
        borderRadius: 16,
        padding: 16,
        marginBottom: 10,
    },
    bookName: {
        fontSize: 16,
        fontWeight: '600',
        color: '#1e3a8a',
    },
    bookMeta: {
        marginTop: 4,
        color: '#475569',
    },
});

const mapStateToProps = (state) => {
    const {personals, booksData} = state;
    return {personals, booksData};
};

const mapDispatchToProps = (dispatch) => bindActionCreators({
    setCurrentBookId,
    setCurrentBookData,
    setAllActiveBooks,
    setExistingCustomers,
}, dispatch);

export default connect(mapStateToProps, mapDispatchToProps)(WelcomeScreen);
