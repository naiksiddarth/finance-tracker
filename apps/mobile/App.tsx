import React, { useState } from "react"
import { ActivityIndicator, StyleSheet, View } from "react-native"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { StatusBar } from "expo-status-bar"
import { GestureHandlerRootView } from "react-native-gesture-handler"
import { SafeAreaProvider } from "react-native-safe-area-context"
import { TransactionSheet } from "@/components/TransactionSheet"
import {
  FloatingNavDock,
  type TabRoute,
} from "@/components/navigation/FloatingNavDock"
import { AmbientCanvas } from "@/components/ui/AmbientCanvas"
import { GlassToast } from "@/components/ui/GlassToast"
import { AuthProvider, useAuth } from "@/context/AuthContext"
import { ThemeProvider, useLiquidTheme } from "@/context/ThemeContext"
import { AccountsScreen } from "@/screens/AccountsScreen"
import { AuthScreen } from "@/screens/AuthScreen"
import { HomeScreen } from "@/screens/HomeScreen"
import { SettingsScreen } from "@/screens/SettingsScreen"
import { SplitScreen } from "@/screens/SplitScreen"
import { UpdateProfileScreen } from "@/screens/UpdateProfileScreen"
import type { ApiTransaction } from "@/types/api"

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 30_000,
    },
  },
})

function AppShell() {
  const { isAuthenticated, isInitialized } = useAuth()
  const { theme } = useLiquidTheme()
  const [activeTab, setActiveTab] = useState<TabRoute>("home")
  const [profileScreenOpen, setProfileScreenOpen] = useState(false)
  const [sheetVisible, setSheetVisible] = useState(false)
  const [editingTx, setEditingTx] = useState<ApiTransaction | null>(null)

  return (
    <View style={styles.flex}>
      <StatusBar style={theme.statusBarStyle} />
      <AmbientCanvas />

      {!isInitialized ? (
        <View style={styles.loader}>
          <ActivityIndicator size="large" color={theme.spinnerColor} />
        </View>
      ) : !isAuthenticated ? (
        <AuthScreen />
      ) : (
        <View style={styles.flex}>
          {activeTab === "home" && (
            <HomeScreen
              onEditTransaction={(tx) => {
                setEditingTx(tx)
                setSheetVisible(true)
              }}
            />
          )}
          {activeTab === "accounts" && <AccountsScreen />}
          {activeTab === "split" && <SplitScreen />}
          {activeTab === "settings" &&
            (profileScreenOpen ? (
              <UpdateProfileScreen onBack={() => setProfileScreenOpen(false)} />
            ) : (
              <SettingsScreen
                onOpenUpdateProfile={() => setProfileScreenOpen(true)}
              />
            ))}

          {!(activeTab === "settings" && profileScreenOpen) && (
            <FloatingNavDock
              activeTab={activeTab}
              onChangeTab={(tab) => {
                setActiveTab(tab)
                setProfileScreenOpen(false)
              }}
              onPressAdd={() => {
                setEditingTx(null)
                setSheetVisible(true)
              }}
            />
          )}

          <TransactionSheet
            visible={sheetVisible}
            editingTransaction={editingTx}
            onClose={() => {
              setSheetVisible(false)
              setEditingTx(null)
            }}
          />
        </View>
      )}

      <GlassToast />
    </View>
  )
}

export default function App() {
  return (
    <GestureHandlerRootView style={styles.flex}>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <ThemeProvider>
            <AuthProvider>
              <AppShell />
            </AuthProvider>
          </ThemeProvider>
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  )
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  loader: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
})
