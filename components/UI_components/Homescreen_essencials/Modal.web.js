import React from 'react';
import {
  FlatList,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import storeObject from "../../../store/store";
import {styles as styleglobal} from '../../../styles/globalStyle';

export default function MyModal(props) {
  return (
    <View>
      <Modal
        visible={props.visible}
        transparent={props.transparent ?? true}
        onRequestClose={props.dismiss}
        animationType={props.animationType ?? 'none'}
      >
        <TouchableWithoutFeedback onPress={props.dismiss}>
          <View style={styles.modalOverlay} />
        </TouchableWithoutFeedback>

        <View style={styles.modalContent}>
          <View style={styles.header}>
            {(props.headerItem || []).map((item, index) => (
              <Text key={`${item}-${index}`} style={styles.headerText}>
                {item}
              </Text>
            ))}
          </View>

          <FlatList
            data={props.mRecord || []}
            keyExtractor={(item, index) => String(item.id || item.date || index)}
            renderItem={({item}) => (
              <TouchableOpacity
                onPress={() => {
                  props.nav.navigate('EntryDetails');
                  props.dismiss();
                  storeObject.setRecordId(item.date);
                }}
              >
                <View style={[styleglobal.row, localStyles.noPad]}>
                  <View style={[styleglobal.container, {flex: 2}]}>
                    <Text style={styleglobal.boldText}>{item.name}</Text>
                    <Text>{item.partner_contact}</Text>
                    <Text style={[styleglobal.greyTextSm, {textAlign: 'left', paddingHorizontal: 0}]}>
                      {item.date?.substring(4, 15).toUpperCase() + " - " + item.date?.substring(16, 21)}
                    </Text>
                  </View>
                  <View style={localStyles.cardGiveAmt}>
                    <Text
                      style={[
                        item.give
                          ? styleglobal.giveAmountText
                          : styleglobal.takeAmountText,
                        {padding: 0, textAlign: 'right'},
                      ]}
                    >
                      {'\u20B9'}{item.amount}
                    </Text>
                  </View>
                </View>
              </TouchableOpacity>
            )}
            ListEmptyComponent={
              <View style={localStyles.emptyState}>
                <Text style={styleglobal.greyTextSm}>No transactions found.</Text>
              </View>
            }
          />
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  modalContent: {
    flex: 1,
    justifyContent: 'center',
    margin: '5%',
    backgroundColor: '#f4f0ec',
  },
  modalOverlay: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#4e54c8',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  headerText: {
    color: 'white',
    fontWeight: 'bold',
  },
});

const localStyles = StyleSheet.create({
  cardGiveAmt: {
    justifyContent: 'center',
    height: '100%',
    backgroundColor: "rgba(255,0,0,.1)",
    alignItems: 'flex-end',
    paddingHorizontal: 12,
  },
  noPad: {
    padding: 0,
    margin: 0,
    height: 50,
    borderBottomWidth: 0.5,
    borderBottomColor: '#dedede',
  },
  emptyState: {
    padding: 24,
    alignItems: 'center',
  },
});
