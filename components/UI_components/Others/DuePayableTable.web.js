import React from "react";
import { MTable } from "../tableDesign";
import {Text, TouchableOpacity, View, StyleSheet} from "react-native";
import {styles} from "../../../styles/globalStyle";
import {Entypo} from '@expo/vector-icons';

export default function DuePayableTable(props) {
  const { navigation, data = [] } = props;

  const headerItems = ["Customer", "Type", "Amount", "Remarks"];
  const widthArr = [220, 110, 110, 210];

  const customItem = (item) => (
    <TouchableOpacity
      onPress={() =>
        navigation.navigate('OneCustomerScreen', {
          phoneNumber: item.contact,
          name: item.name,
        })
      }
    >
      <View style={mStyle.container}>
        <View style={[{width: widthArr[0] - 20, flexDirection: "row"}]}>
          <View style={styles.initialsCont}>
            <Entypo size={23} name="user" color={"#ffffff"} />
          </View>
          <View style={styles.cNameTimeCont}>
            <Text style={styles.cName}>{item.name}</Text>
          </View>
        </View>
        <View style={[styles.cAmtTimeCont, {marginLeft: 10, alignItems:"center", width: widthArr[1]}]}>
          <Text style={styles.takeAmountText}>{item.type}</Text>
        </View>
        <View style={[styles.cAmtTimeCont, {alignItems:"center", width: widthArr[2]}]}>
          <Text style={styles.takeAmountText}>{item.amount}</Text>
        </View>
        <View style={[styles.cAmtTimeCont, {alignItems:"center", width: widthArr[3]}]}>
          <Text style={styles.takeAmountText}>{item.remarks}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={{flex: 1, marginHorizontal: 5}}>
      <MTable
        isCustomItem={true}
        customItem={(item) => customItem(item)}
        headerItems={headerItems}
        isTouchableItem={false}
        style={{flex:1}}
        itemKey={"recordid"}
        data={data}
        widthArr={widthArr}
      />
    </View>
  );
}

const mStyle = StyleSheet.create({
  container: {
    flexDirection: 'row',
    padding: 10,
    alignItems: 'center',
    borderBottomWidth: 0.2,
    borderColor: '#dedede',
  },
});
