import React from 'react';
import { KeyboardAvoidingView, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';
import { makeStyles } from '../theme';

type FormScreenProps = {
  children: React.ReactNode;
  edges?: Edge[];
};

/**
 * Scrollable, keyboard-aware layout for forms. Content is capped in width so
 * forms stay readable on tablets and in landscape.
 */
export function FormScreen({ children, edges = ['top', 'bottom'] }: FormScreenProps) {
  const styles = useStyles();
  return (
    <SafeAreaView style={styles.safeArea} edges={edges}>
      {/* RN 0.84 draws edge-to-edge on Android, so 'padding' is needed on both platforms. */}
      <KeyboardAvoidingView style={styles.flex} behavior="padding">
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.inner}>{children}</View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const useStyles = makeStyles(t =>
  StyleSheet.create({
    safeArea: { flex: 1, backgroundColor: t.colors.background },
    flex: { flex: 1 },
    scrollContent: {
      flexGrow: 1,
      justifyContent: 'center',
      padding: t.spacing.xl,
    },
    inner: {
      width: '100%',
      maxWidth: 480,
      alignSelf: 'center',
      gap: t.spacing.lg,
    },
  }),
);
