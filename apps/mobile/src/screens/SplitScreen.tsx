import React, { useEffect, useState } from "react"
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native"
import AsyncStorage from "@react-native-async-storage/async-storage"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { GlassCard } from "@/components/ui/GlassCard"
import { GlassPill } from "@/components/ui/GlassPill"
import { useAuth } from "@/context/AuthContext"
import { useLiquidTheme } from "@/context/ThemeContext"
import { formatMoney } from "@/utils/format"
import { triggerHaptic } from "@/utils/haptics"

interface SplitItem {
  id: string
  group: string
  members: string
  amount: number
  direction: "owed" | "owe"
  settled: boolean
}

const SPLITS_STORAGE_KEY = "@prism/splits_v1"

const INITIAL_SPLITS: SplitItem[] = [
  {
    id: "sp1",
    group: "Coorg Weekend Trip",
    members: "Aarav, Meera & you",
    amount: 3450,
    direction: "owed",
    settled: false,
  },
  {
    id: "sp2",
    group: "Indiranagar Flat Wi-Fi & Maid",
    members: "Rohan & you",
    amount: 2400,
    direction: "owed",
    settled: false,
  },
  {
    id: "sp3",
    group: "Friday Team Sushi",
    members: "You owe Priya",
    amount: 1200,
    direction: "owe",
    settled: false,
  },
]

export function SplitScreen() {
  const insets = useSafeAreaInsets()
  const { currency } = useAuth()
  const { theme, showToast } = useLiquidTheme()
  const [splits, setSplits] = useState<SplitItem[]>(INITIAL_SPLITS)

  useEffect(() => {
    AsyncStorage.getItem(SPLITS_STORAGE_KEY)
      .then((raw) => {
        if (raw) {
          setSplits(JSON.parse(raw) as SplitItem[])
        }
      })
      .catch(() => undefined)
  }, [])

  const updateSplits = (next: SplitItem[]) => {
    setSplits(next)
    void AsyncStorage.setItem(SPLITS_STORAGE_KEY, JSON.stringify(next))
  }

  const toggleSettled = (id: string) => {
    const target = splits.find((s) => s.id === id)
    if (!target) return
    const next = splits.map((item) =>
      item.id === id ? { ...item, settled: !item.settled } : item
    )
    updateSplits(next)
    triggerHaptic("success")
    showToast(
      !target.settled
        ? `Marked "${target.group}" as settled`
        : `Reopened "${target.group}"`
    )
  }

  let owedToYou = 0
  let youOwe = 0
  for (const item of splits) {
    if (item.settled) continue
    if (item.direction === "owed") owedToYou += item.amount
    else youOwe += item.amount
  }
  const net = owedToYou - youOwe

  return (
    <View
      style={[styles.container, { paddingTop: Math.max(insets.top + 8, 20) }]}
    >
      <View style={styles.header}>
        <View>
          <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
            Shared Expenses
          </Text>
          <Text style={[styles.title, { color: theme.textPrimary }]}>
            Split &amp; Settle
          </Text>
        </View>
        <GlassPill contentStyle={styles.badgePill}>
          <Text
            style={[
              styles.badgeText,
              { color: net >= 0 ? theme.positive : theme.negative },
            ]}
          >
            {net >= 0
              ? `You're owed ${formatMoney(net, currency, false)}`
              : `You owe ${formatMoney(Math.abs(net), currency, false)}`}
          </Text>
        </GlassPill>
      </View>

      <GlassCard style={styles.summaryCard} contentStyle={styles.summaryInner}>
        <View style={styles.balanceCol}>
          <Text style={[styles.mutedCaption, { color: theme.textMuted }]}>
            Owed to you
          </Text>
          <Text style={[styles.balanceAmount, { color: theme.positive }]}>
            +{formatMoney(owedToYou, currency, true)}
          </Text>
        </View>

        <View style={[styles.divider, { backgroundColor: theme.border }]} />

        <View style={styles.balanceCol}>
          <Text style={[styles.mutedCaption, { color: theme.textMuted }]}>
            You owe
          </Text>
          <Text style={[styles.balanceAmount, { color: theme.negative }]}>
            -{formatMoney(youOwe, currency, true)}
          </Text>
        </View>
      </GlassCard>

      <View style={styles.sectionHead}>
        <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>
          Active Groups
        </Text>
        <Text style={[styles.mutedCaption, { color: theme.textMuted }]}>
          Tap Settle to mark paid
        </Text>
      </View>

      <FlatList
        data={splits}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{
          gap: 10,
          paddingBottom: Math.max(insets.bottom + 94, 110),
        }}
        showsVerticalScrollIndicator={false}
        ListFooterComponent={
          <Pressable
            onPress={() => {
              updateSplits(INITIAL_SPLITS)
              triggerHaptic("success")
              showToast("Sample splits restored")
            }}
            style={[
              styles.resetBtn,
              {
                borderColor: theme.border,
                backgroundColor: theme.surface,
              },
            ]}
          >
            <Text style={[styles.resetText, { color: theme.textSecondary }]}>
              Reset Sample Splits
            </Text>
          </Pressable>
        }
        renderItem={({ item }) => (
          <GlassCard borderRadius={18} contentStyle={styles.splitCard}>
            <View style={styles.splitInfo}>
              <Text style={[styles.splitTitle, { color: theme.textPrimary }]}>
                {item.group}
              </Text>
              <Text style={[styles.splitSub, { color: theme.textMuted }]}>
                {item.members} •{" "}
                {item.direction === "owed" ? "owes you" : "you owe"}{" "}
                <Text
                  style={[styles.splitSubBold, { color: theme.textPrimary }]}
                >
                  {formatMoney(item.amount, currency, false)}
                </Text>
              </Text>
            </View>

            <Pressable
              onPress={() => toggleSettled(item.id)}
              style={[
                styles.actionBtn,
                item.settled
                  ? {
                      backgroundColor: theme.positiveBg,
                      borderColor: theme.positiveBorder,
                    }
                  : {
                      backgroundColor: theme.primaryBg,
                      borderColor: theme.primaryBg,
                    },
              ]}
            >
              <Text
                style={[
                  styles.actionText,
                  {
                    color: item.settled ? theme.positive : theme.primaryText,
                  },
                ]}
              >
                {item.settled ? "Settled ✓" : "Settle Up"}
              </Text>
            </Pressable>
          </GlassCard>
        )}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 18,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    marginBottom: 18,
  },
  subtitle: {
    fontSize: 13.5,
    fontWeight: "500",
  },
  title: {
    fontSize: 25,
    fontWeight: "800",
    letterSpacing: -0.5,
    marginTop: 2,
  },
  badgePill: {
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: "700",
    fontVariant: ["tabular-nums"],
  },
  summaryCard: {
    marginBottom: 20,
  },
  summaryInner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 18,
  },
  balanceCol: {
    gap: 4,
  },
  mutedCaption: {
    fontSize: 12,
  },
  balanceAmount: {
    fontSize: 19,
    fontWeight: "800",
    fontVariant: ["tabular-nums"],
  },
  divider: {
    width: 1,
    height: 36,
  },
  sectionHead: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
  },
  splitCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  splitInfo: {
    flex: 1,
  },
  splitTitle: {
    fontSize: 14.5,
    fontWeight: "700",
  },
  splitSub: {
    fontSize: 12,
    marginTop: 3,
  },
  splitSubBold: {
    fontWeight: "700",
    fontVariant: ["tabular-nums"],
  },
  actionBtn: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 9999,
    borderWidth: 1,
  },
  actionText: {
    fontSize: 12,
    fontWeight: "700",
  },
  resetBtn: {
    marginTop: 8,
    paddingVertical: 13,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: "center",
  },
  resetText: {
    fontSize: 13,
    fontWeight: "600",
  },
})
