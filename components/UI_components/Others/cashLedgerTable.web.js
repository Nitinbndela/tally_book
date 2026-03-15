import React from "react";
import { MTable } from "../tableDesign";
import {Text, View, StyleSheet} from "react-native";
import {styles} from "../../../styles/globalStyle";

export default function CashLedgerTable(props) {
  const { data = [] } = props;
  const headerItems = ["Date", "Cash In", "Cash Out", "Particulars"];
  const widthArr = [110, 110, 110, 110];

  const tableFooter = () => {
    const footer = ["NET", `\u20B9 ${data?.total?.cashInTotal ?? 0}`, `\u20B9 ${data?.total?.cashOutTotal ?? 0}`];
    return (
      <View style={mStyle.bottomRow}>
        {footer.map((item, index) => (
          <Text key={`${item}-${index}`} style={[mStyle.text, { width: widthArr[index] || 110 }]}>
            {item}
          </Text>
        ))}
      </View>
    );
  };

  const customItem = (item) => (
    <View style={mStyle.container}>
      <View style={[{width: widthArr[0] - 10, flexDirection: "row"}]}>
        <View style={styles.cNameTimeCont}>
          <Text style={[styles.cTime,{fontWeight: "bold"}]}>{item.name}</Text>
          <Text style={styles.cTime}>{item.date}</Text>
        </View>
      </View>
      <View style={[styles.cAmtTimeCont, {marginLeft: 10, alignItems:"center", width: widthArr[1]}]}>
        <Text style={styles.takeAmountText}>
          {((item.give === 1 && item.take === 0) || (item.give === 2 && item.take === 0)) ? item.amount : 0}
        </Text>
      </View>
      <View style={[styles.cAmtTimeCont, {alignItems:"center", width: widthArr[2]}]}>
        <Text style={styles.giveAmountText}>
          {((item.give === 1 && item.take === 0) || (item.give === 2 && item.take === 0)) ? 0 : item.amount}
        </Text>
      </View>
      <View style={[styles.cAmtTimeCont, {width: widthArr[3]}]}>
        <Text>{item.remarks}</Text>
      </View>
    </View>
  );

  return (
    <View style={{flex: 1}}>
      <MTable
        isCustomItem={true}
        customItem={(item) => customItem(item)}
        headerItems={headerItems}
        isTouchableItem={false}
        style={{flex:1}}
        itemKey={"date"}
        data={data.data}
        widthArr={widthArr}
        tableFooter={tableFooter}
        isTableFooter={true}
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
  text: {
    textAlign: 'center',
    fontWeight: 'bold',
    color:'white',
  },
  bottomRow:{
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#4e54c8',
    paddingVertical: 14,
    paddingHorizontal: 8,
  },
});
