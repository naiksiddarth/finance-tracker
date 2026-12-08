import React, { useState } from "react"
import { ActivityIndicator, StyleSheet, View } from "react-native"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { StatusBar } from "expo-status-bar"
import { GestureHandlerRootView } from "react-native-gesture-handler"
import { SafeAreaProvider } from "react-native-safe-area-context"
import {
  TransactionSheet,
  type TransactionPreset,
} from "@/components/TransactionSheet"
import {
  FloatingNavDock,
  type TabRoute,
} from "@/components/navigation/FloatingNavDock"
import { AmbientCanvas } from "@/components/ui/AmbientCanvas"
import { GlassToast } from "@/components/ui/GlassToast"
import { AuthProvider, useAuth } from "@/context/AuthContext"
import { ThemeProvider, useLiquidTheme } from "@/context/ThemeContext"
import { AccountsScreen } from "@/screens/AccountsScreen"
import { AppearanceScreen } from "@/screens/AppearanceScreen"
import { AuthScreen } from "@/screens/AuthScreen"
import { BudgetsScreen } from "@/screens/BudgetsScreen"
import { HomeScreen } from "@/screens/HomeScreen"
import { ManageCategoriesScreen } from "@/screens/ManageCategoriesScreen"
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
  const [settingsSubView, setSettingsSubView] = useState<
    "main" | "profile" | "categories" | "appearance"
  >("main")
  const [budgetsOverlay, setBudgetsOverlay] = useState<{
    open: boolean
    month?: string
  }>({ open: false })
  const [sheetVisible, setSheetVisible] = useState(false)
  const [editingTx, setEditingTx] = useState<ApiTransaction | null>(null)
  const [txPreset, setTxPreset] = useState<TransactionPreset | null>(null)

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
          {budgetsOverlay.open ? (
            <BudgetsScreen
              initialMonth={budgetsOverlay.month}
              onBack={() => setBudgetsOverlay({ open: false })}
            />
          ) : (
            <>
              {activeTab === "home" && (
                <HomeScreen
                  onEditTransaction={(tx) => {
                    setEditingTx(tx)
                    setTxPreset(null)
                    setSheetVisible(true)
                  }}
                  onOpenBudgets={(monthKey) =>
                    setBudgetsOverlay({ open: true, month: monthKey })
                  }
                />
              )}
              {activeTab === "accounts" && (
                <AccountsScreen
                  onOpenTransfer={(preset) => {
                    setEditingTx(null)
                    setTxPreset({
                      type: "transfer",
                      accountId: preset?.accountId,
                      toAccountId: preset?.toAccountId,
                    })
                    setSheetVisible(true)
                  }}
                  onEditTransaction={(tx) => {
                    setEditingTx(tx)
                    setTxPreset(null)
                    setSheetVisible(true)
                  }}
                />
              )}
              {activeTab === "split" && <SplitScreen />}
              {activeTab === "settings" &&
                (settingsSubView === "profile" ? (
                  <UpdateProfileScreen
                    onBack={() => setSettingsSubView("main")}
                  />
                ) : settingsSubView === "categories" ? (
                  <ManageCategoriesScreen
                    onBack={() => setSettingsSubView("main")}
                  />
                ) : settingsSubView === "appearance" ? (
                  <AppearanceScreen onBack={() => setSettingsSubView("main")} />
                ) : (
                  <SettingsScreen
                    onOpenUpdateProfile={() => setSettingsSubView("profile")}
                    onOpenManageCategories={() =>
                      setSettingsSubView("categories")
                    }
                    onOpenAppearance={() => setSettingsSubView("appearance")}
                    onOpenBudgets={() => setBudgetsOverlay({ open: true })}
                  />
                ))}

              {!(activeTab === "settings" && settingsSubView !== "main") && (
                <FloatingNavDock
                  activeTab={activeTab}
                  onChangeTab={(tab) => {
                    setActiveTab(tab)
                    setSettingsSubView("main")
                  }}
                  onPressAdd={() => {
                    setEditingTx(null)
                    setTxPreset(null)
                    setSheetVisible(true)
                  }}
                />
              )}
            </>
          )}

          <TransactionSheet
            visible={sheetVisible}
            editingTransaction={editingTx}
            initialPreset={txPreset}
            onDuplicate={(preset) => {
              setEditingTx(null)
              setTxPreset(preset)
            }}
            onClose={() => {
              setSheetVisible(false)
              setEditingTx(null)
              setTxPreset(null)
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
