import { ConvexProvider, ConvexReactClient } from "convex/react";
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

const convex = new ConvexReactClient("https://modest-goose-574.convex.cloud");

export default function RootLayout() {
  return (
    <ConvexProvider client={convex}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="(auth)/login" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen
          name="book/[id]"
          options={{
            headerShown: true,
            title: 'Detail Buku',
            headerBackTitle: 'Kembali',
          }}
        />
      </Stack>
      <StatusBar style="auto" />
    </ConvexProvider>
  );
}
