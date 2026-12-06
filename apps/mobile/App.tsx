import './global.css';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView, Text, View } from 'react-native';

export default function App() {
  return (
    <SafeAreaView className="flex-1 bg-surface-background">
      <View className="flex-1 items-center justify-center p-lg">
        <View className="w-full max-w-md rounded-lg border border-border bg-surface p-lg">
          <Text className="text-center text-2xl font-bold text-primary">E-Learning Mobile</Text>
          <Text className="mt-sm text-center text-sm text-surface-mutedForeground">
            Các khóa học bạn đã đăng ký sẽ hiển thị tại đây.
          </Text>
        </View>
      </View>
      <StatusBar style="auto" />
    </SafeAreaView>
  );
}
