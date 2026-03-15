import React from 'react';
import {
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import {bindActionCreators} from 'redux';
import {connect} from 'react-redux';
import dbObject from '../../components/database/db';
import storeObject from '../../store/store';
import {setCurrentBookData, setCurrentBookId} from '../../redux/actions/personalsActions';
import {setExistingCustomers} from '../../redux/actions/booksDataActions';

function Header(props) {
    const books = props.booksData.allActiveBooks || [];
    const activeBookId = props.personals.currentBookId;
    const currentBookName = props.personals.currentBookData?.name || 'Lekha Jhokha Web';

    const selectBook = async (book) => {
        const existingCustomers = await dbObject.getExistingContacts(book.id);

        storeObject.setCurrentBook(book.id);
        storeObject.setCurrentBookData(book);
        storeObject.setExistingCustomers(existingCustomers);

        props.setCurrentBookId(book.id);
        props.setCurrentBookData(book);
        props.setExistingCustomers(existingCustomers);

        await dbObject.setCurrentBook(book.id);
    };

    return (
        <View style={styles.wrapper}>
            <View style={styles.headerRow}>
                <View>
                    <Text style={styles.kicker}>Current book</Text>
                    <Text style={styles.title}>{currentBookName}</Text>
                </View>

                <Pressable onPress={() => props.navigation?.navigate('WelcomeScreen')} style={styles.newBookButton}>
                    <Text style={styles.newBookButtonText}>New Book</Text>
                </Pressable>
            </View>

            {books.length > 0 ? (
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.bookChips}>
                    {books.map((book) => {
                        const selected = book.id === activeBookId;

                        return (
                            <Pressable
                                key={book.id}
                                onPress={() => selectBook(book)}
                                style={[styles.bookChip, selected && styles.bookChipSelected]}
                            >
                                <Text style={[styles.bookChipText, selected && styles.bookChipTextSelected]}>
                                    {book.name}
                                </Text>
                            </Pressable>
                        );
                    })}
                </ScrollView>
            ) : null}
        </View>
    );
}

const styles = StyleSheet.create({
    wrapper: {
        paddingHorizontal: 18,
        paddingTop: 18,
        paddingBottom: 12,
        backgroundColor: '#4e54c8',
    },
    headerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    kicker: {
        color: '#c7d2fe',
        fontSize: 12,
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    title: {
        marginTop: 4,
        color: '#ffffff',
        fontSize: 24,
        fontWeight: '700',
    },
    newBookButton: {
        paddingHorizontal: 14,
        paddingVertical: 10,
        borderRadius: 12,
        backgroundColor: '#ffffff',
    },
    newBookButtonText: {
        color: '#312e81',
        fontWeight: '700',
    },
    bookChips: {
        paddingTop: 14,
        paddingBottom: 4,
    },
    bookChip: {
        marginRight: 10,
        paddingHorizontal: 14,
        paddingVertical: 10,
        borderRadius: 999,
        backgroundColor: 'rgba(255,255,255,0.18)',
    },
    bookChipSelected: {
        backgroundColor: '#ffffff',
    },
    bookChipText: {
        color: '#ffffff',
        fontWeight: '600',
    },
    bookChipTextSelected: {
        color: '#312e81',
    },
});

const mapStateToProps = (state) => {
    const {personals, booksData} = state;
    return {personals, booksData};
};

const mapDispatchToProps = (dispatch) => bindActionCreators({
    setCurrentBookId,
    setCurrentBookData,
    setExistingCustomers,
}, dispatch);

export default connect(mapStateToProps, mapDispatchToProps)(Header);
