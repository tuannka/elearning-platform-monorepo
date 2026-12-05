import { StatusBar } from 'expo-status-bar';
import { SafeAreaView, StyleSheet, Text, View } from 'react-native';
import { designTokens } from '@elearning/shared';

export default function App() {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>E-Learning Mobile</Text>
        <Text style={styles.subtitle}>Các khóa học bạn đã đăng ký sẽ hiển thị tại đây.</Text>
      </View>
      <StatusBar style="auto" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: designTokens.colors.neutral.background,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: designTokens.spacing.lg,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: designTokens.colors.brand.primary,
  },
  subtitle: {
    marginTop: designTokens.spacing.sm,
    fontSize: 15,
    textAlign: 'center',
    color: designTokens.colors.neutral.textSecondary,
  },
});
