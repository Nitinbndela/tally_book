const STORAGE_KEY = 'lekhajhoka-web-db';

const defaultState = () => ({
    books: [],
    records: [],
    contactwithrecords: [],
    loanrecords: [],
    visitingrecords: [],
    firstuse: {firstuse: 1, remoteid: null},
    binpass: {firstuse: 1, binpass: null, remoteid: null},
    personals: {
        id: 1,
        fullname: '',
        phone_no: '',
        auth_token: null,
        active: null,
        language: 'english',
        currency: 'INR',
        tagline: '',
        shopaddress: '',
        email: '',
        first_sign_in: null,
        last_sign_in: null,
        photourl: null,
        isemailverified: null,
        uid: null,
        currentbook: 0,
        UPIID: '',
        remoteid: null,
    },
});

const createRows = (items = []) => {
    const rows = items.map((item) => ({...item}));
    rows._array = rows;
    rows.item = (index) => rows[index];
    return rows;
};

const getStorage = () => {
    if (typeof globalThis !== 'undefined' && globalThis.localStorage) {
        return globalThis.localStorage;
    }

    return null;
};

const toNumber = (value) => {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : 0;
};

const normalizeDateString = (value) => {
    if (!value) {
        return new Date().toString();
    }

    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) {
        return new Date().toString();
    }

    return parsed.toString();
};

const sortByLatest = (a, b) =>
    new Date(b.lastupdated || b.date || 0).getTime() - new Date(a.lastupdated || a.date || 0).getTime();

const readState = () => {
    const storage = getStorage();

    if (!storage) {
        return defaultState();
    }

    const raw = storage.getItem(STORAGE_KEY);

    if (!raw) {
        const initial = defaultState();
        storage.setItem(STORAGE_KEY, JSON.stringify(initial));
        return initial;
    }

    try {
        return {
            ...defaultState(),
            ...JSON.parse(raw),
        };
    } catch (error) {
        const initial = defaultState();
        storage.setItem(STORAGE_KEY, JSON.stringify(initial));
        return initial;
    }
};

const writeState = (nextState) => {
    const storage = getStorage();

    if (storage) {
        storage.setItem(STORAGE_KEY, JSON.stringify(nextState));
    }
};

const withState = (updater) => {
    const state = readState();
    const result = updater(state);
    writeState(state);
    return result;
};

const getActiveBooks = (state) => state.books.filter((book) => book.trashed === 0);
const getTrashedBooks = (state) => state.books.filter((book) => book.trashed === 1);

const getCurrentBookId = (state) => {
    if (state.personals.currentbook) {
        return state.personals.currentbook;
    }

    const firstBook = getActiveBooks(state)[0];
    return firstBook ? firstBook.id : 0;
};

const getBookRecords = (state, bookId) =>
    state.records
        .filter((record) => record.book_id === bookId && record.isDeleted !== 1)
        .sort(sortByLatest);

const syncContactsForBook = (state, bookId) => {
    const recordMap = new Map();

    getBookRecords(state, bookId).forEach((record) => {
        const key = `${record.partner_contact || ''}-${record.name || ''}`;
        const existing = recordMap.get(key) || {
            address: null,
            bookid: bookId,
            contact: record.partner_contact || '',
            lastupdated: record.lastupdated || record.date,
            loanYes: 0,
            name: record.name || 'Unnamed customer',
            netAmount: 0,
            pAmount: null,
            rAmount: null,
            recordid: record.recordid,
            remoteid: null,
            uploaded: record.uploaded || 0,
            isDeleted: 0,
        };

        existing.lastupdated = record.lastupdated || record.date;
        existing.recordid = record.recordid;
        existing.netAmount += record.take === 1 ? toNumber(record.amount) : -toNumber(record.amount);
        recordMap.set(key, existing);
    });

    const otherContacts = state.contactwithrecords.filter((contact) => contact.bookid !== bookId);
    const syncedContacts = Array.from(recordMap.values()).sort(sortByLatest);
    state.contactwithrecords = [...otherContacts, ...syncedContacts];
    return syncedContacts;
};

const ensureBookCard = (state, bookId) => {
    if (state.visitingrecords.length > 0) {
        return;
    }

    const currentBook = state.books.find((book) => book.id === bookId);
    const fallbackName = currentBook ? currentBook.name : 'My Business';

    state.visitingrecords.push({
        recordid: 1,
        BUSINESS_NAME: fallbackName,
        USER_NAME: state.personals.fullname || 'Owner',
        PH_NO: state.personals.phone_no || '',
        GST_NO: '',
        BUSINESS_TYPE: 'Business',
        ADDRESS: state.personals.shopaddress || '',
        EMAIL: state.personals.email || '',
        DESIGNATION: 'Owner',
    });
};

const createRecordObject = (state, payload) => {
    const nextId = state.records.reduce((max, record) => Math.max(max, record.recordid || record.id || 0), 0) + 1;
    const amount = toNumber(payload.amount);
    const date = normalizeDateString(payload.date);
    const type = payload.type || 'Other';
    const direction = payload.direction === 'in' ? 'in' : 'out';
    const give = direction === 'out' ? 1 : 0;
    const take = direction === 'in' ? 1 : 0;

    return {
        id: nextId,
        recordid: nextId,
        book_id: payload.book_id,
        bookid: payload.book_id,
        partner_contact: payload.partner_contact || '',
        contact: payload.partner_contact || '',
        name: payload.name || 'Unnamed customer',
        amount,
        netAmount: direction === 'in' ? amount : -amount,
        type,
        remarks: payload.remarks || '',
        give,
        take,
        date,
        lastupdated: date,
        attachment: 'null',
        uploaded: 0,
        isDeleted: 0,
    };
};

class WebDatabase {
    async isFirstUse() {
        const state = readState();
        return {rows: createRows([state.firstuse])};
    }

    async firstUseDone() {
        withState((state) => {
            state.firstuse.firstuse = 0;
        });
        return true;
    }

    async getAllActiveBooks() {
        const state = readState();
        return createRows(getActiveBooks(state));
    }

    async getAllTrashedBooks() {
        const state = readState();
        return getTrashedBooks(state);
    }

    async addBook(bookname, password) {
        return withState((state) => {
            const nextId = state.books.reduce((max, book) => Math.max(max, book.id || 0), 0) + 1;
            const book = {
                id: nextId,
                name: bookname,
                trashed: 0,
                password,
                remoteid: null,
            };

            state.books.push(book);
            state.personals.currentbook = nextId;
            ensureBookCard(state, nextId);
            return 1;
        });
    }

    async getBook(id) {
        const state = readState();
        return state.books.find((book) => book.id === id && book.trashed === 0) || {};
    }

    async setCurrentBook(bookid) {
        withState((state) => {
            state.personals.currentbook = bookid;
            ensureBookCard(state, bookid);
        });
        return true;
    }

    async getCurrentBook() {
        const state = readState();
        return getCurrentBookId(state);
    }

    async getUserData() {
        const state = readState();
        return {...state.personals};
    }

    async setLanguage(language) {
        withState((state) => {
            state.personals.language = language;
        });
        return true;
    }

    async setCurrency(currency) {
        withState((state) => {
            state.personals.currency = currency;
        });
        return true;
    }

    async setFullName(name) {
        withState((state) => {
            state.personals.fullname = name;
        });
        return true;
    }

    async setPhoneNo(phone) {
        withState((state) => {
            state.personals.phone_no = phone;
        });
        return true;
    }

    async setUid(uid) {
        withState((state) => {
            state.personals.uid = uid;
        });
        return true;
    }

    async setIsEmailVerified(isemailverified) {
        withState((state) => {
            state.personals.isemailverified = isemailverified;
        });
        return true;
    }

    async setPhotoUrl(photourl) {
        withState((state) => {
            state.personals.photourl = photourl;
        });
        return true;
    }

    async setLastSignIn(last_sign_in) {
        withState((state) => {
            state.personals.last_sign_in = last_sign_in;
        });
        return true;
    }

    async setFirstSignIn(first_sign_in) {
        withState((state) => {
            state.personals.first_sign_in = first_sign_in;
        });
        return true;
    }

    async setEmail(email) {
        withState((state) => {
            state.personals.email = email;
        });
        return true;
    }

    async setShopAddress(shopaddress) {
        withState((state) => {
            state.personals.shopaddress = shopaddress;
        });
        return true;
    }

    async setTagline(tagline) {
        withState((state) => {
            state.personals.tagline = tagline;
        });
        return true;
    }

    async setUPI(UPIID) {
        withState((state) => {
            state.personals.UPIID = UPIID;
        });
        return true;
    }

    async updateBookName(bookid, name) {
        withState((state) => {
            const book = state.books.find((item) => item.id === bookid);
            if (book) {
                book.name = name;
            }
        });
        return true;
    }

    async addBooktoTrash(id) {
        withState((state) => {
            const book = state.books.find((item) => item.id === id);
            if (book) {
                book.trashed = 1;
            }

            if (state.personals.currentbook === id) {
                const nextBook = getActiveBooks(state)[0];
                state.personals.currentbook = nextBook ? nextBook.id : 0;
            }
        });
        return true;
    }

    async removeBookFromTrash(id) {
        withState((state) => {
            const book = state.books.find((item) => item.id === id);
            if (book) {
                book.trashed = 0;
            }
        });
        return true;
    }

    async deleteBookFromTrash(id) {
        withState((state) => {
            const book = state.books.find((item) => item.id === id);
            if (book) {
                book.trashed = 2;
            }
        });
        return true;
    }

    async getExistingContacts(bookId) {
        const state = readState();
        return syncContactsForBook(state, bookId);
    }

    async getExistingContactsWithDue(bookId) {
        return this.getExistingContacts(bookId);
    }

    async getExistingContactsWithGave(bookId) {
        return this.getExistingContacts(bookId);
    }

    async getExistingContactsWithRecble(bookId) {
        return this.getExistingContacts(bookId);
    }

    async getRecordByQueryString(bookId, queryString) {
        const state = readState();
        const records = getBookRecords(state, bookId);

        if (!queryString || queryString === '1=1') {
            return records;
        }

        if (queryString.includes('give = 1') || queryString.includes('give = 2')) {
            return records.filter((record) => record.give > 0 && record.take === 0);
        }

        if (queryString.includes('take = 1') || queryString.includes('take = 2')) {
            return records.filter((record) => record.take > 0 && record.give === 0);
        }

        return records;
    }

    async getRecord(bookId) {
        const state = readState();
        return getBookRecords(state, bookId);
    }

    async getRecordById(recordId) {
        const state = readState();
        return state.records.find((record) => record.recordid === recordId && record.isDeleted !== 1) || null;
    }

    async getRecordByDate(recordKey) {
        const state = readState();
        return state.records.filter(
            (record) => record.recordid === recordKey || record.date === recordKey || record.lastupdated === recordKey
        );
    }

    async getAllRecord() {
        const state = readState();
        return state.records.filter((record) => record.isDeleted !== 1).sort(sortByLatest);
    }

    async addWebRecord(payload) {
        return withState((state) => {
            const record = createRecordObject(state, payload);
            state.records.push(record);
            syncContactsForBook(state, payload.book_id);
            return record;
        });
    }

    async removeWebRecord(recordId) {
        return withState((state) => {
            const record = state.records.find((item) => item.recordid === recordId);
            if (record) {
                record.isDeleted = 1;
                syncContactsForBook(state, record.book_id);
            }
            return true;
        });
    }

    async removeEntry(recordKey) {
        return withState((state) => {
            const record = state.records.find(
                (item) => item.recordid === recordKey || item.date === recordKey || item.lastupdated === recordKey
            );

            if (record) {
                record.isDeleted = 1;
                syncContactsForBook(state, record.book_id);
            }

            return true;
        });
    }

    async getCustomerCount(bookid) {
        const state = readState();
        const count = syncContactsForBook(state, bookid).length;
        return [{'COUNT(*)': count}];
    }

    async getSumOfAllRed(bookId) {
        const records = await this.getRecord(bookId);
        return records.reduce((sum, record) => sum + (record.take === 1 ? toNumber(record.amount) : 0), 0);
    }

    async getSumOfAllGreen(bookId) {
        const records = await this.getRecord(bookId);
        return records.reduce((sum, record) => sum + (record.give === 1 ? toNumber(record.amount) : 0), 0);
    }

    async getSumOfTakesContact(bookId, contact) {
        const records = await this.getRecordsOfUser(contact, bookId);
        return records._array.reduce((sum, record) => sum + (record.take === 1 ? toNumber(record.amount) : 0), 0);
    }

    async getSumOfGavesContact(bookId, contact) {
        const records = await this.getRecordsOfUser(contact, bookId);
        return records._array.reduce((sum, record) => sum + (record.give === 1 ? toNumber(record.amount) : 0), 0);
    }

    async getSumOfDue(bookId) {
        const records = await this.getDuePayableRecord(bookId);
        return records.reduce((sum, record) => sum + (record.take === 1 ? toNumber(record.amount) : 0), 0);
    }

    async getSumOfPay(bookId) {
        const records = await this.getDuePayableRecord(bookId);
        return records.reduce((sum, record) => sum + (record.give === 1 ? toNumber(record.amount) : 0), 0);
    }

    async getSumOfTakes(bookId) {
        return this.getSumOfAllRed(bookId);
    }

    async getSumOfGaves(bookId) {
        return this.getSumOfAllGreen(bookId);
    }

    async getCashInTransactions(bookId) {
        const records = await this.getRecord(bookId);
        return records.filter((record) => record.type === 'Cash' && record.take === 1);
    }

    async getCashOutTransactions(bookId) {
        const records = await this.getRecord(bookId);
        return records.filter((record) => record.type === 'Cash' && record.give === 1);
    }

    async getDuePayableRecord(bookId) {
        const records = await this.getRecord(bookId);
        return records.filter((record) => ['Sales', 'Purchases', 'Other'].includes(record.type));
    }

    async getDetailsOfUser(phone, bookid) {
        const state = readState();
        const contacts = syncContactsForBook(state, bookid);
        const match = contacts.find((item) => item.contact === phone && item.isDeleted !== 1);
        return {rows: createRows(match ? [match] : [])};
    }

    async getRecordsOfUser(phone, bookid) {
        const state = readState();
        return createRows(
            getBookRecords(state, bookid).filter((record) => record.partner_contact === phone)
        );
    }

    async getVisitingCard() {
        const state = readState();
        return createRows(state.visitingrecords);
    }

    async setVisitingCard(BUSINESS_NAME, USER_NAME, PH_NO, GST_NO, BUSINESS_TYPE, ADDRESS, EMAIL, DESIGNATION) {
        return withState((state) => {
            const nextId = state.visitingrecords.reduce((max, item) => Math.max(max, item.recordid || 0), 0) + 1;

            state.visitingrecords.push({
                recordid: nextId,
                BUSINESS_NAME,
                USER_NAME,
                PH_NO,
                GST_NO,
                BUSINESS_TYPE,
                ADDRESS,
                EMAIL,
                DESIGNATION,
            });

            return true;
        });
    }

    async upsertVisitingCard(payload) {
        return withState((state) => {
            const existing = state.visitingrecords[0];
            const record = {
                recordid: existing ? existing.recordid : 1,
                BUSINESS_NAME: payload.BUSINESS_NAME || '',
                USER_NAME: payload.USER_NAME || '',
                PH_NO: payload.PH_NO || '',
                GST_NO: payload.GST_NO || '',
                BUSINESS_TYPE: payload.BUSINESS_TYPE || '',
                ADDRESS: payload.ADDRESS || '',
                EMAIL: payload.EMAIL || '',
                DESIGNATION: payload.DESIGNATION || '',
            };

            if (existing) {
                state.visitingrecords[0] = record;
            } else {
                state.visitingrecords.push(record);
            }

            return true;
        });
    }

    async checkifbinisfirsttime() {
        const state = readState();
        return {rows: createRows([state.binpass])};
    }

    async setBinPassword(pass) {
        withState((state) => {
            state.binpass.binpass = pass;
            state.binpass.firstuse = 0;
        });
        return true;
    }

    async checkBinPassword(password) {
        const state = readState();
        return state.binpass.binpass === password ? 1 : 0;
    }

    async checkBookPassword(id, password) {
        const state = readState();
        const book = state.books.find((item) => item.id === id);
        return book && book.password === password ? 1 : 0;
    }
}

const dbObject = new Proxy(new WebDatabase(), {
    get(target, prop, receiver) {
        if (prop in target) {
            const value = Reflect.get(target, prop, receiver);
            return typeof value === 'function' ? value.bind(target) : value;
        }

        return async () => [];
    },
});

export default dbObject;
