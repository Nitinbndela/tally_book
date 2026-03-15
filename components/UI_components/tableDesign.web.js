import React from "react";
import {FlatList, ScrollView, StyleSheet, Text, TouchableOpacity, View} from "react-native";

export const MTable = (props) => {
  const {
    isTouchableItem = false,
    isCustomItem = false,
    headerItems = [],
    widthArr = [],
    isTableFooter = false,
    isHeader = true,
    isHorizontalScroll = true,
  } = props;

  const renderHeader = () => {
    if (!isHeader || !headerItems.length) {
      return null;
    }

    return (
      <View style={styles.header}>
        {headerItems.map((item, index) => (
          <Text
            key={`${item}-${index}`}
            style={[styles.headerText, widthArr[index] ? { width: widthArr[index] } : styles.flexCell]}
          >
            {item}
          </Text>
        ))}
      </View>
    );
  };

  const renderDefaultItem = (item) => {
    const entries = Object.entries(item);

    return (
      <View style={styles.row}>
        {entries.map(([key, value], index) => (
          <Text
            key={`${key}-${index}`}
            style={[styles.cellText, widthArr[index] ? { width: widthArr[index] } : styles.flexCell]}
          >
            {String(value ?? '')}
          </Text>
        ))}
      </View>
    );
  };

  const renderItem = ({item, index}) => {
    const content = isCustomItem ? props.customItem(item, index) : renderDefaultItem(item);

    if (isTouchableItem) {
      return <TouchableOpacity onPress={props?.onPressItem}>{content}</TouchableOpacity>;
    }

    return content;
  };

  const tableContent = (
    <View style={[styles.table, props?.style]}>
      {renderHeader()}
      <FlatList
        data={props?.data}
        keyExtractor={(item, index) => String(item?.[props?.itemKey] ?? index)}
        renderItem={renderItem}
        style={props?.tableContentStyle}
      />
      {isTableFooter && props?.tableFooter ? props.tableFooter() : null}
    </View>
  );

  return (
    <View style={styles.wrapper}>
      {isHorizontalScroll ? <ScrollView horizontal>{tableContent}</ScrollView> : tableContent}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    width: '100%',
  },
  table: {
    backgroundColor: '#fff',
    borderRadius: 4,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    backgroundColor: '#4e54c8',
    paddingVertical: 14,
    paddingHorizontal: 8,
  },
  headerText: {
    color: '#fff',
    fontWeight: 'bold',
    textAlign: 'center',
  },
  row: {
    flexDirection: 'row',
    backgroundColor: '#E7E6E1',
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#d1d5db',
  },
  cellText: {
    color: '#374151',
  },
  flexCell: {
    flex: 1,
  },
});
