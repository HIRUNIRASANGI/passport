import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useAppSelector } from '../../../app/hooks';
import { AppText } from '../../../components';
import { makeStyles } from '../../../theme';
import { selectFirstName } from '../../auth/authSlice';

export function HomeScreen() {
  const styles = useStyles();
  const firstName = useAppSelector(selectFirstName);
  return (
    <View style={styles.container}>
      <AppText variant="title">Hello, {firstName}</AppText>
    </View>
  );
}

const useStyles = makeStyles(t =>
  StyleSheet.create({
    container: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: t.colors.background,
    },
  }),
);
