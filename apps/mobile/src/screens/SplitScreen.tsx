import React, { useEffect, useState } from "react"
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native"
import AsyncStorage from "@react-native-async-storage/async-storage"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { GlassCard } from "@/components/ui/GlassCard"
import { GlassPill } from "@/components/ui/GlassPill"
import { useAuth } from "@/context/AuthContext"
import { useLiquidTheme } from "@/context/ThemeContext"
import { GLASS_TOKENS } from "@/theme/themes"
import { formatMoney } from "@/utils/format"

interface SplitItem {
  id: string
  group: string
  members: string
  amount: number
  direction: "owed" | "owe"
  settled: boolean
}

const SPLITS_STORAGE_KEY = "@liquidy/splits_v1"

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
  const { showToast } = useLiquidTheme()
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
          <Text style={styles.subtitle}>Shared Expenses</Text>
          <Text style={styles.title}>Split &amp; Settle</Text>
        </View>
        <GlassPill contentStyle={styles.badgePill}>
          <Text style={styles.badgeText}>
            {net >= 0
              ? `You're owed ${formatMoney(net, currency, false)}`
              : `You owe ${formatMoney(Math.abs(net), currency, false)}`}
          </Text>
        </GlassPill>
      </View>

      <GlassCard style={styles.summaryCard} contentStyle={styles.summaryInner}>
        <View style={styles.balanceCol}>
          <Text style={styles.mutedCaption}>Owed to you</Text>
          <Text style={[styles.balanceAmount, { color: GLASS_TOKENS.mint }]}>
            +{formatMoney(owedToYou, currency, true)}
          </Text>
        </View>

        <View style={styles.divider} />

        <View style={styles.balanceCol}>
          <Text style={styles.mutedCaption}>You owe</Text>
          <Text style={[styles.balanceAmount, { color: GLASS_TOKENS.coral }]}>
            -{formatMoney(youOwe, currency, true)}
          </Text>
        </View>
      </GlassCard>

      <View style={styles.sectionHead}>
        <Text style={styles.sectionTitle}>Active Groups</Text>
        <Text style={styles.mutedCaption}>Tap Settle to mark paid</Text>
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
              showToast("Sample splits restored")
            }}
            style={styles.resetBtn}
          >
            <Text style={styles.resetText}>Reset Sample Splits</Text>
          </Pressable>
        }
        renderItem={({ item }) => (
          <GlassCard borderRadius={18} contentStyle={styles.splitCard}>
            <View style={styles.splitInfo}>
              <Text style={styles.splitTitle}>{item.group}</Text>
              <Text style={styles.splitSub}>
                {item.members} •{" "}
                {item.direction === "owed" ? "owes you" : "you owe"}{" "}
                <Text style={styles.splitSubBold}>
                  {formatMoney(item.amount, currency, false)}
                </Text>
              </Text>
            </View>

            <Pressable
              onPress={() => toggleSettled(item.id)}
              style={[
                styles.actionBtn,
                item.settled && styles.actionBtnSettled,
              ]}
            >
              <Text
                style={[
                  styles.actionText,
                  item.settled && styles.actionTextSettled,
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
    color: GLASS_TOKENS.textSecondary,
  },
  title: {
    fontSize: 25,
    fontWeight: "800",
    color: GLASS_TOKENS.textPrimary,
    letterSpacing: -0.5,
    marginTop: 2,
  },
  badgePill: {
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: "600",
    color: GLASS_TOKENS.mint,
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
    color: GLASS_TOKENS.textMuted,
  },
  balanceAmount: {
    fontSize: 19,
    fontWeight: "800",
    fontVariant: ["tabular-nums"],
  },
  divider: {
    width: 1,
    height: 36,
    backgroundColor: "rgba(255, 255, 255, 0.16)",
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
    color: GLASS_TOKENS.textPrimary,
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
    color: GLASS_TOKENS.textPrimary,
  },
  splitSub: {
    fontSize: 12,
    color: GLASS_TOKENS.textMuted,
    marginTop: 3,
  },
  splitSubBold: {
    color: GLASS_TOKENS.textPrimary,
    fontWeight: "700",
    fontVariant: ["tabular-nums"],
  },
  actionBtn: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 9999,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.24)",
    backgroundColor: "rgba(255, 255, 255, 0.14)",
  },
  actionBtnSettled: {
    backgroundColor: GLASS_TOKENS.mintBg,
    borderColor: GLASS_TOKENS.mintBorder,
  },
  actionText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#ffffff",
  },
  actionTextSettled: {
    color: GLASS_TOKENS.mint,
  },
  resetBtn: {
    marginTop: 8,
    paddingVertical: 13,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.14)",
    backgroundColor: "rgba(255, 255, 255, 0.05)",
    alignItems: "center",
  },
  resetText: {
    color: GLASS_TOKENS.textSecondary,
    fontSize: 13,
    fontWeight: "600",
  },
})
