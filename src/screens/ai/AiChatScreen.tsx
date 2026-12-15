import Ionicons from '@expo/vector-icons/Ionicons';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useEffect, useRef, useState } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { VideoView, useVideoPlayer } from 'expo-video';
import {
  Animated,
  Easing,
  KeyboardAvoidingView,
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import PhotoVisual from '../../components/PhotoVisual';
import SlidingTabs from '../../components/SlidingTabs';
import { AnimatedMount, useSheetAnimation } from '../../components/ScreenTransition';
import { FAKE_ITEMS, type FakeItem } from '../../data/fakeData';
import { colors, fontFamily, fontSize, radius, shadows, spacing } from '../../theme/tokens';
import { PaywallScreen, RechargeModal } from './AiPaywall';

type Props = {
  initialCredits: number;
  onClose: () => void;
};

type TabKey = 'free' | 'plan' | 'live';

type Message = {
  id: string;
  role: 'user' | 'ai' | 'aiText';
  text: string;
  outfitCard?: boolean;
  productRow?: boolean;
  importLink?: boolean;
};

const TABS: { key: TabKey; label: string }[] = [
  { key: 'free', label: 'Free Chat' },
  { key: 'plan', label: 'Plan' },
  { key: 'live', label: 'Live View' },
];

const WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const PLAN_GRID: (number | null)[] = [
  28, 29, 30, 1, 2, 3, 4,
  5, 6, 7, 8, 9, 10, 11,
  12, 13, 14, 15, 16, 17, 18,
  19, 20, 21, 22, 23, 24, 25,
  26, 27, 28, 29, 30, 31, null,
  1, 2, 3, 4, 5, 6, 7,
];

const LIVE_USER_PROMPTS = [
  'What should I wear with this?',
  'And with sneakers?',
  'What colors work best?',
];
const LIVE_AI_REPLIES = [
  'With your blue jeans.',
  'White sneakers would be perfect — they brighten the whole look.',
  'Earthy tones like beige and ecru suit it beautifully.',
];

const ADVICE_TIPS = [
  'Based on your wardrobe, I suggest balancing light and dark pieces: try your cream hoodie with the black pants and white sneakers for an effortless everyday look.',
  'You already own three very similar blue tops — before buying another one, let’s style the ones you have in a new way.',
  'For a polished look, repeat one color at least twice: shoes and bag in the same tone instantly ties an outfit together.',
];

function Waveform({ listening, light = false, compact = false }: { listening: boolean; light?: boolean; compact?: boolean }) {
  const heights = compact
    ? listening
      ? [8, 16, 22, 12]
      : [6, 11, 15, 8]
    : listening
      ? [10, 20, 30, 16, 26, 12, 20]
      : [7, 12, 16, 9, 14, 8, 12];
  const pulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (!listening) {
      pulse.setValue(1);
      return undefined;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1.14, duration: 260, useNativeDriver: Platform.OS !== 'web' }),
        Animated.timing(pulse, { toValue: 0.9, duration: 260, useNativeDriver: Platform.OS !== 'web' }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [listening, pulse]);

  return (
    <Animated.View style={[styles.waveform, { transform: [{ scaleY: pulse }] }]}>
      {heights.map((h, i) => (
        <View
          key={i}
          style={[
            styles.waveBar,
            { height: h, backgroundColor: light ? colors.surface : colors.ink },
          ]}
        />
      ))}
    </Animated.View>
  );
}

function TranscriptionBubble({
  role,
  text,
  exiting,
  dimmed,
}: {
  role: 'user' | 'ai';
  text: string;
  exiting: boolean;
  dimmed: boolean;
}) {
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(anim, {
      toValue: exiting ? 0 : dimmed ? 0.45 : 1,
      duration: exiting ? 450 : 320,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: Platform.OS !== 'web',
    }).start();
  }, [exiting, dimmed, anim]);
  return (
    <Animated.View
      style={{ opacity: anim, alignSelf: role === 'user' ? 'flex-end' : 'flex-start' }}
    >
      <View style={role === 'user' ? styles.userBubble : styles.aiBubble}>
        <Text style={role === 'user' ? styles.userBubbleText : styles.aiBubbleText}>{text}</Text>
      </View>
    </Animated.View>
  );
}

function ThinkingText() {
  const opacity = useRef(new Animated.Value(0.45)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 1, duration: 650, useNativeDriver: Platform.OS !== 'web' }),
        Animated.timing(opacity, { toValue: 0.45, duration: 650, useNativeDriver: Platform.OS !== 'web' }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [opacity]);
  return <Animated.Text style={[styles.thinking, { opacity }]}>Thinking…</Animated.Text>;
}

function VoiceBar({
  listening,
  onToggle,
  onCamera,
}: {
  listening: boolean;
  onToggle: () => void;
  onCamera: () => void;
}) {
  return (
    <Pressable
      accessibilityLabel={listening ? 'Arrêter l’écoute' : 'Parler à l’IA'}
      style={styles.voiceBar}
      onPress={onToggle}
    >
      <Pressable accessibilityLabel="Changer de pièce" style={styles.voiceCamera} onPress={onCamera}>
        <Ionicons name="camera-reverse-outline" size={22} color={colors.ink} />
      </Pressable>
      <Waveform listening={listening} />
      <View style={{ width: 40 }} />
    </Pressable>
  );
}

function AiMenuSheet({
  credits,
  unlocked,
  onClose,
  onRecharge,
  onBuy,
}: {
  credits: number;
  unlocked: boolean;
  onClose: () => void;
  onRecharge: () => void;
  onBuy: () => void;
}) {
  const { opacity, translateY, close } = useSheetAnimation();
  return (
    <Animated.View style={[styles.scrim, { opacity }]}>
      <Pressable style={StyleSheet.absoluteFill} onPress={() => close(onClose)} />
      <Animated.View
        style={[styles.menuSheet, { opacity, transform: [{ translateY }] }]}
        pointerEvents="box-none"
      >
        <View style={styles.menuHeader}>
          <Text style={styles.menuTitle}>AI Stylist</Text>
        </View>
        <View style={styles.menuRowDisabled}>
          <Ionicons name="flash" size={18} color={colors.primary} />
          <Text style={styles.menuRowLabel}>Credits: {credits}</Text>
        </View>
        <Pressable style={[styles.menuRow, styles.menuRowDivider]} onPress={() => close(onRecharge)}>
          <Text style={styles.menuRowLabel}>Recharge credits</Text>
        </Pressable>
        <Pressable style={[styles.menuRow, styles.menuRowDivider]} onPress={() => close(onBuy)}>
          <Text style={styles.menuRowLabel}>{unlocked ? 'Feature unlocked ✓' : 'Buy the feature — once'}</Text>
        </Pressable>
      </Animated.View>
    </Animated.View>
  );
}

export default function AiChatScreen({ initialCredits, onClose }: Props) {
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState<TabKey>('free');
  const [credits, setCredits] = useState(initialCredits);
  const [unlocked, setUnlocked] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [thinking, setThinking] = useState(false);
  const [input, setInput] = useState('');
  const [voiceMode, setVoiceMode] = useState(false);
  const [listening, setListening] = useState(false);
  const [attachIndex, setAttachIndex] = useState<number | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [rechargeOpen, setRechargeOpen] = useState(false);
  const [paywallOpen, setPaywallOpen] = useState(false);
  const [pending, setPending] = useState<{ text: string; attach: FakeItem | null } | null>(null);
  const [selectedPlanDay, setSelectedPlanDay] = useState(1);
  const [plannedDays, setPlannedDays] = useState<Set<number>>(() => new Set([1]));
  const [liveMuted, setLiveMuted] = useState(false);
  const [liveTranscripts, setLiveTranscripts] = useState<{ id: string; role: 'user' | 'ai'; text: string }[]>([]);
  const [exitingId, setExitingId] = useState<string | null>(null);
  const liveTimers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const player = useVideoPlayer(require('../../../assets/ai/sweater.mp4'), (p) => {
    p.loop = true;
    p.muted = true;
    p.pause();
  });

  // Slow breathing pulse for the bottom lime glow (chat screens feel alive, not static).
  const glowAnim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, { toValue: 1, duration: 2400, easing: Easing.inOut(Easing.sin), useNativeDriver: Platform.OS !== 'web' }),
        Animated.timing(glowAnim, { toValue: 0, duration: 2400, easing: Easing.inOut(Easing.sin), useNativeDriver: Platform.OS !== 'web' }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [glowAnim]);
  const glowOpacity = glowAnim.interpolate({ inputRange: [0, 1], outputRange: [0.35, 1] });
  const glowTranslateY = glowAnim.interpolate({ inputRange: [0, 1], outputRange: [18, -18] });

  useEffect(() => () => {
    liveTimers.current.forEach(clearTimeout);
  }, []);
  const adviceCounter = useRef(0);
  const scrollRef = useRef<any>(null);

  const attachedItem: FakeItem | null =
    attachIndex !== null ? FAKE_ITEMS[attachIndex % FAKE_ITEMS.length] : null;

  const appendMessages = (newMessages: Message[]) => {
    setMessages((prev) => [...prev, ...newMessages]);
    setTimeout(() => {
      try {
        scrollRef.current?.scrollToEnd({ animated: true });
      } catch {
        // ScrollView unmounted (tab switch) — nothing to scroll.
      }
    }, 120);
  };

  const buildResponses = (text: string, attach: FakeItem | null): Message[] => {
    const lower = text.toLowerCase();
    const id = () => `${Date.now()}-${Math.random()}`;

    if (attach || /outfit|wear|piece|style/.test(lower)) {
      const weekday = WEEKDAYS[(4 + selectedPlanDay - 1) % 7];
      setPlannedDays((prev) => new Set(prev).add(selectedPlanDay));
      return [
        {
          id: id(),
          role: 'ai',
          text: `I've added the outfit created for ${weekday} the ${selectedPlanDay}`,
          outfitCard: true,
        },
      ];
    }

    if (/import|gallery|upload|photo|clothes|wardrobe/.test(lower)) {
      return [
        { id: id(), role: 'ai', text: 'Of course!' },
        {
          id: id(),
          role: 'aiText',
          text: 'I can import your clothes straight from your gallery. Every photo is cleaned up to look like a product sheet, then sorted automatically by category, color, season and pattern — no manual work.',
          importLink: true,
          productRow: true,
        },
      ];
    }

    if (/weather|tomorrow|week|plan|calendar|rain|cold|hot/.test(lower)) {
      return [
        {
          id: id(),
          role: 'ai',
          text: `Based on the weather and your calendar, I've planned this week's outfits around your favorites. Tomorrow looks mild — perfect for layers.`,
        },
      ];
    }

    const tip = ADVICE_TIPS[adviceCounter.current % ADVICE_TIPS.length];
    adviceCounter.current += 1;
    return [{ id: id(), role: 'ai', text: tip }];
  };

  const doSend = (rawText: string, attach: FakeItem | null) => {
    const text = rawText.trim();
    if (!text && !attach) return;
    setCredits((c) => c - 1);
    const userText = text || 'Create an outfit with this piece';
    appendMessages([{ id: `${Date.now()}-u`, role: 'user', text: userText }]);
    setInput('');
    setAttachIndex(null);
    setThinking(true);
    setTimeout(() => {
      setThinking(false);
      appendMessages(buildResponses(text, attach));
    }, 900);
  };

  const sendPrompt = (rawText: string, attach: FakeItem | null) => {
    if (credits <= 0) {
      setPending({ text: rawText, attach });
      setRechargeOpen(true);
      return;
    }
    doSend(rawText, attach);
  };

  const handleRechargeContinue = (packCredits: number) => {
    setCredits((c) => c + packCredits);
    setRechargeOpen(false);
    if (pending) {
      const p = pending;
      setPending(null);
      setTimeout(() => doSend(p.text, p.attach), 150);
    }
  };

  const handlePurchase = (packCredits: number) => {
    const bonus = unlocked ? 0 : 20;
    const newBalance = credits + packCredits + bonus;
    setCredits(newBalance);
    setUnlocked(true);
    setPaywallOpen(false);
    appendMessages([
      {
        id: `${Date.now()}-welcome`,
        role: 'ai',
        text: `Welcome aboard! The AI Stylist feature is unlocked — you now have ${newBalance} credits.`,
      },
    ]);
  };

  const cycleAttach = () =>
    setAttachIndex((prev) => (prev === null ? 0 : prev < FAKE_ITEMS.length - 1 ? prev + 1 : null));

  const clearLiveTimers = () => {
    liveTimers.current.forEach(clearTimeout);
    liveTimers.current = [];
  };

  const appendLiveTranscript = (role: 'user' | 'ai', text: string) => {
    const entry = { id: `${Date.now()}-${Math.random()}`, role, text };
    setLiveTranscripts((prev) => {
      const next = [...prev, entry];
      if (next.length > 3) {
        const oldest = next[0];
        setExitingId(oldest.id);
        setTimeout(() => {
          setLiveTranscripts((cur) => cur.filter((m) => m.id !== oldest.id));
          setExitingId((cur) => (cur === oldest.id ? null : cur));
        }, 480);
      }
      return next;
    });
  };

  const startLiveConversation = () => {
    player.replay();
    const script: { role: 'user' | 'ai'; text: string }[] = [
      { role: 'user', text: LIVE_USER_PROMPTS[0] },
      { role: 'ai', text: LIVE_AI_REPLIES[0] },
      { role: 'user', text: LIVE_USER_PROMPTS[1] },
      { role: 'ai', text: LIVE_AI_REPLIES[1] },
      { role: 'user', text: LIVE_USER_PROMPTS[2] },
      { role: 'ai', text: LIVE_AI_REPLIES[2] },
    ];
    let delay = 350;
    script.forEach((step) => {
      const timer = setTimeout(() => appendLiveTranscript(step.role, step.text), delay);
      liveTimers.current.push(timer);
      delay += 1500;
    });
  };

  const toggleListening = () => {
    if (tab === 'live') {
      if (listening) {
        clearLiveTimers();
        setListening(false);
        player.pause();
      } else {
        setListening(true);
        startLiveConversation();
      }
      return;
    }
    setListening((v) => !v);
  };

  const planWeekday = WEEKDAYS[(4 + selectedPlanDay - 1) % 7];

  const renderMessage = (message: Message) => {
    if (message.role === 'user') {
      return (
        <View key={message.id} style={styles.userRow}>
          <View style={styles.userBubble}>
            <Text style={styles.userBubbleText}>{message.text}</Text>
          </View>
        </View>
      );
    }
    if (message.role === 'aiText') {
      return (
        <View key={message.id} style={styles.aiTextBlock}>
          <Text style={styles.aiTextBody}>{message.text}</Text>
          {message.importLink ? <Text style={styles.seeAllLink}>See all ↗</Text> : null}
          {message.productRow ? (
            <View style={styles.productRow}>
              {(['wardrobe-grey-hoodie', 'wardrobe-black-jeans', 'wardrobe-cream-sneakers'] as const).map((image) => (
                <PhotoVisual key={image} image={image} width={92} height={92} fit="contain" style={{ borderRadius: radius.field }} />
              ))}
            </View>
          ) : null}
        </View>
      );
    }
    return (
      <View key={message.id} style={styles.aiRow}>
        <View style={styles.aiBubble}>
          <Text style={styles.aiBubbleText}>{message.text}</Text>
        </View>
        {message.outfitCard ? (
          <View style={styles.outfitThumbCard}>
            <PhotoVisual image="wardrobe-grey-hoodie" width={54} height={54} fit="contain" style={{ borderRadius: radius.field }} />
            <PhotoVisual image="wardrobe-black-jeans" width={54} height={54} fit="contain" style={{ borderRadius: radius.field }} />
            <PhotoVisual image="wardrobe-cream-sneakers" width={46} height={46} fit="contain" style={{ borderRadius: radius.field }} />
          </View>
        ) : null}
      </View>
    );
  };

  const freeChatContent = (
    <ScrollView
      ref={scrollRef}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.chatScroll}
    >
      {messages.length === 0 ? (
        <View style={styles.emptyChat}>
          <View style={styles.emptyCollage}>
            <Image
              source={require('../../../assets/ai/collage-spiral.png')}
              style={{ width: 240, height: 265 }}
              resizeMode="contain"
            />
          </View>
          <Text style={styles.emptyTitle}>Discover your AI stylist</Text>
        </View>
      ) : (
        <View style={styles.messagesWrap}>
          {messages.map((message) => (
            <AnimatedMount key={message.id} translateFrom={8}>
              {renderMessage(message)}
            </AnimatedMount>
          ))}
          {thinking ? <ThinkingText /> : null}
        </View>
      )}
    </ScrollView>
  );

  const planContent = (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.planScroll}>
      <View style={styles.planWeekdays}>
        {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
          <Text key={d} style={styles.planWeekdayLabel}>{d}</Text>
        ))}
      </View>
      <View style={styles.planGrid}>
        {PLAN_GRID.map((day, index) => {
          if (day === null) return <View key={`e-${index}`} style={styles.planCell} />;
          const isPrevNext = index < 3 || index > 34;
          const isSelected = !isPrevNext && day === selectedPlanDay;
          return (
            <Pressable
              key={index}
              style={styles.planCell}
              onPress={() => {
                if (!isPrevNext) setSelectedPlanDay(day);
              }}
            >
              <View style={[styles.planDayBox, isSelected && styles.planDayBoxSelected]}>
                <Text style={[styles.planDayText, isPrevNext && styles.planDayMuted]}>{day}</Text>
              </View>
              {!isPrevNext && plannedDays.has(day) ? <View style={styles.planDot} /> : null}
            </Pressable>
          );
        })}
      </View>

      {plannedDays.has(selectedPlanDay) ? (
        <View style={styles.planBubbleRow}>
          <View style={styles.aiBubble}>
            <Text style={styles.aiBubbleText}>
              I've added the outfit created for {planWeekday} the {selectedPlanDay}
            </Text>
          </View>
          <View style={styles.outfitThumbCard}>
            <PhotoVisual image="wardrobe-grey-hoodie" width={54} height={54} fit="contain" style={{ borderRadius: radius.field }} />
            <PhotoVisual image="wardrobe-black-jeans" width={54} height={54} fit="contain" style={{ borderRadius: radius.field }} />
            <PhotoVisual image="wardrobe-cream-sneakers" width={46} height={46} fit="contain" style={{ borderRadius: radius.field }} />
          </View>
        </View>
      ) : (
        <Text style={styles.planHint}>Tap a day, then ask me to create an outfit for it below.</Text>
      )}
      {thinking ? <ThinkingText /> : null}
    </ScrollView>
  );

  const liveContent = (
    <View style={styles.liveArea}>
      <View style={styles.livePhoto}>
        <Image
          source={require('../../../assets/ai/sweater.png')}
          style={StyleSheet.absoluteFill}
          resizeMode="cover"
        />
        <VideoView
          player={player}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          nativeControls={false}
        />
      </View>

      <View style={styles.liveControls}>
        <Ionicons name="chevron-forward" size={20} color={colors.surface} />
        <Pressable
          accessibilityLabel="Rejouer la vidéo"
          onPress={() => player.replay()}
        >
          <Ionicons name="camera-reverse-outline" size={21} color={colors.surface} />
        </Pressable>
        <Pressable accessibilityLabel={liveMuted ? 'Réactiver le son' : 'Couper le son'} onPress={() => setLiveMuted((v) => !v)}>
          <Ionicons name={liveMuted ? 'volume-mute-outline' : 'volume-high-outline'} size={21} color={colors.surface} />
        </Pressable>
      </View>

      <View style={styles.liveBubbles}>
        {liveTranscripts.map((m, index) => (
          <TranscriptionBubble
            key={m.id}
            role={m.role}
            text={m.text}
            exiting={m.id === exitingId}
            dimmed={index === liveTranscripts.length - 3}
          />
        ))}
      </View>
    </View>
  );

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={[styles.header, { paddingTop: insets.top + spacing.sm }]}>
        <Pressable accessibilityLabel="Fermer le styliste IA" style={styles.headerButton} onPress={onClose}>
          <Ionicons name="close" size={26} color={colors.ink} />
        </Pressable>
        <Text style={styles.headerTitle}>AI Stylist</Text>
        <Pressable accessibilityLabel="Menu du styliste IA" style={styles.headerButton} onPress={() => setMenuOpen(true)}>
          <Ionicons name="ellipsis-vertical" size={22} color={colors.ink} />
        </Pressable>
      </View>

      <SlidingTabs
        tabs={TABS}
        activeKey={tab}
        onChange={(key) => {
          if (key !== 'live' && listening) {
            clearLiveTimers();
            setListening(false);
            player.pause();
          }
          setTab(key as TabKey);
        }}
        labelStyle={styles.tabLabel}
        activeLabelStyle={styles.tabLabelActive}
        containerStyle={{ borderBottomWidth: 1, borderBottomColor: colors.border }}
      />

      <View style={styles.content}>
        {tab === 'free' ? freeChatContent : tab === 'plan' ? planContent : liveContent}
      </View>

      {/* The live video remains untinted; only chat and planning have a glow. */}
      {tab !== 'live' ? (
        <Animated.View
          style={[styles.bottomGlow, { opacity: glowOpacity, transform: [{ translateY: glowTranslateY }] }]}
          pointerEvents="none"
        >
          <LinearGradient
            colors={['rgba(255,255,255,0)', 'rgba(199,255,0,0.4)']}
            style={StyleSheet.absoluteFill}
          />
        </Animated.View>
      ) : null}

      {/* Composer */}
      <View style={[styles.composerWrap, { paddingBottom: insets.bottom + spacing.md }]}>
        {tab !== 'live' ? (
          <>
            {attachedItem ? (
              <View style={styles.attachChip}>
                <PhotoVisual image={attachedItem.image} width={38} height={38} fit="contain" style={{ borderRadius: 19 }} />
                <Text style={styles.attachName} numberOfLines={1}>{attachedItem.name}</Text>
                <Pressable accessibilityLabel="Retirer la pièce" onPress={() => setAttachIndex(null)}>
                  <Ionicons name="close" size={18} color={colors.ink} />
                </Pressable>
              </View>
            ) : null}

            {voiceMode ? (
              <VoiceBar listening={listening} onToggle={toggleListening} onCamera={cycleAttach} />
            ) : (
              <View style={styles.composerPill}>
                <Pressable accessibilityLabel="Joindre une pièce" onPress={cycleAttach}>
                  <Ionicons name="add-circle-outline" size={27} color={colors.ink} />
                </Pressable>
                <TextInput
                  value={input}
                  onChangeText={setInput}
                  placeholder="What should we style?"
                  placeholderTextColor={colors.textSecondary}
                  style={styles.composerInput}
                  onSubmitEditing={() => sendPrompt(input, attachedItem)}
                  returnKeyType="send"
                />
                {input.trim().length > 0 ? (
                  <Pressable
                    accessibilityLabel="Envoyer"
                    style={styles.sendButton}
                    onPress={() => sendPrompt(input, attachedItem)}
                  >
                    <Ionicons name="arrow-up" size={19} color={colors.ink} />
                  </Pressable>
                ) : (
                  <>
                    <Pressable accessibilityLabel="Micro" onPress={() => setVoiceMode(true)}>
                      <Ionicons name="mic-outline" size={23} color={colors.ink} />
                    </Pressable>
                    <Pressable
                      accessibilityLabel="Mode vocal"
                      style={styles.voiceCircle}
                      onPress={() => setVoiceMode(true)}
                    >
                      <Waveform listening={false} light compact />
                    </Pressable>
                  </>
                )}
              </View>
            )}
          </>
        ) : (
          <VoiceBar listening={listening} onToggle={toggleListening} onCamera={() => player.replay()} />
        )}
      </View>

      {/* Credits menu */}
      {menuOpen ? (
        <AiMenuSheet
          credits={credits}
          unlocked={unlocked}
          onClose={() => setMenuOpen(false)}
          onRecharge={() => {
            setMenuOpen(false);
            setRechargeOpen(true);
          }}
          onBuy={() => {
            setMenuOpen(false);
            setPaywallOpen(true);
          }}
        />
      ) : null}

      {rechargeOpen ? (
        <RechargeModal onClose={() => setRechargeOpen(false)} onContinue={handleRechargeContinue} />
      ) : null}

      {paywallOpen ? (
        <View style={styles.paywallOverlay}>
          <PaywallScreen onClose={() => setPaywallOpen(false)} onPurchase={handlePurchase} />
        </View>
      ) : null}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
  },
  headerButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    flex: 1,
    fontFamily: fontFamily.uiMedium,
    fontSize: fontSize.heading,
    color: colors.ink,
    textAlign: 'center',
  },
  tabsRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
  },
  tabLabel: {
    fontFamily: fontFamily.uiRegular,
    fontSize: 15,
    color: colors.textSecondary,
    paddingVertical: spacing.sm,
  },
  tabLabelActive: {
    fontFamily: fontFamily.uiSemiBold,
    color: colors.ink,
  },
  tabUnderline: {
    height: 2,
    alignSelf: 'stretch',
    backgroundColor: 'transparent',
  },
  tabUnderlineActive: {
    backgroundColor: colors.ink,
  },
  content: {
    flex: 1,
  },
  chatScroll: {
    paddingHorizontal: spacing.screenPadding,
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
    flexGrow: 1,
  },
  emptyChat: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 60,
  },
  emptyCollage: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  emptyTitle: {
    fontFamily: fontFamily.displayRegular,
    fontSize: 30,
    color: colors.ink,
    textAlign: 'center',
    marginTop: spacing.xl,
  },
  messagesWrap: {
    gap: spacing.md,
  },
  userRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  userBubble: {
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: 18,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    maxWidth: '82%',
  },
  userBubbleText: {
    fontFamily: fontFamily.uiRegular,
    fontSize: 15,
    color: colors.ink,
  },
  aiRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.sm,
  },
  aiBubble: {
    backgroundColor: colors.ink,
    borderRadius: 18,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    maxWidth: '72%',
  },
  aiBubbleText: {
    fontFamily: fontFamily.uiRegular,
    fontSize: 15,
    lineHeight: 21,
    color: colors.surface,
  },
  aiTextBlock: {
    maxWidth: '92%',
  },
  aiTextBody: {
    fontFamily: fontFamily.uiRegular,
    fontSize: 15,
    lineHeight: 22,
    color: colors.ink,
  },
  seeAllLink: {
    fontFamily: fontFamily.monoRegular,
    fontSize: fontSize.caption,
    color: colors.ink,
    marginTop: spacing.xs,
    alignSelf: 'flex-end',
  },
  productRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  outfitThumbCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.xs,
    alignItems: 'center',
    gap: 4,
    ...shadows.card,
  },
  thinking: {
    fontFamily: fontFamily.monoRegular,
    fontSize: fontSize.bodySm,
    color: colors.textSecondary,
  },
  planScroll: {
    paddingHorizontal: spacing.screenPadding,
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
  },
  planWeekdays: {
    flexDirection: 'row',
  },
  planWeekdayLabel: {
    flex: 1,
    textAlign: 'center',
    fontFamily: fontFamily.uiRegular,
    fontSize: fontSize.caption,
    color: colors.textSecondary,
  },
  planGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: spacing.sm,
  },
  planCell: {
    width: `${100 / 7}%`,
    height: 46,
    alignItems: 'center',
    justifyContent: 'center',
  },
  planDayBox: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  planDayBoxSelected: {
    backgroundColor: colors.primary,
  },
  planDayText: {
    fontFamily: fontFamily.uiRegular,
    fontSize: 16,
    color: colors.ink,
  },
  planDayMuted: {
    color: colors.textSecondary,
    fontSize: 13,
  },
  planDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: colors.lavenderStrong,
    marginTop: 2,
  },
  planBubbleRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.sm,
    marginTop: spacing.xl,
  },
  planHint: {
    fontFamily: fontFamily.monoRegular,
    fontSize: fontSize.bodySm,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: spacing.xl,
  },
  liveArea: {
    flex: 1,
    position: 'relative',
    backgroundColor: '#EFE9E1',
  },
  livePhoto: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  liveItemLabel: {
    fontFamily: fontFamily.uiMedium,
    fontSize: fontSize.bodySm,
    color: colors.ink,
    marginTop: spacing.md,
    backgroundColor: 'rgba(255,255,255,0.75)',
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    overflow: 'hidden',
  },
  liveControls: {
    position: 'absolute',
    top: spacing.md,
    right: spacing.screenPadding,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.ink,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    height: 42,
    zIndex: 3,
  },
  liveBubbles: {
    position: 'absolute',
    left: spacing.screenPadding,
    right: spacing.screenPadding,
    bottom: 110,
    gap: spacing.sm,
    zIndex: 2,
  },
  composerWrap: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    backgroundColor: 'transparent',
  },
  bottomGlow: {
    position: 'absolute',
    left: 0,
    right: 0,
    // Overscan prevents a gap below the gradient during its vertical motion.
    bottom: -20,
    height: 170,
    zIndex: 0,
  },
  attachChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    alignSelf: 'flex-start',
    backgroundColor: colors.bgAlt,
    borderRadius: radius.pill,
    padding: 6,
    paddingRight: spacing.sm,
    marginBottom: spacing.sm,
  },
  attachName: {
    fontFamily: fontFamily.uiMedium,
    fontSize: fontSize.caption,
    color: colors.ink,
    maxWidth: 170,
  },
  composerPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: '#EFF7D8',
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    height: 56,
  },
  composerInput: {
    flex: 1,
    minWidth: 0,
    fontFamily: fontFamily.uiRegular,
    fontSize: fontSize.body,
    color: colors.ink,
  },
  voiceCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  waveform: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    height: 34,
  },
  waveBar: {
    width: 3.5,
    borderRadius: 2,
    backgroundColor: colors.ink,
  },
  voiceBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(199,255,0,0.55)',
    borderRadius: radius.pill,
    paddingHorizontal: spacing.lg,
    height: 64,
  },
  voiceCamera: {
    width: 40,
    alignItems: 'center',
  },
  scrim: {
    ...StyleSheet.absoluteFill,
    backgroundColor: colors.scrim,
    justifyContent: 'flex-end',
    zIndex: 40,
  },
  menuSheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.sheetTop,
    borderTopRightRadius: radius.sheetTop,
    overflow: 'hidden',
    paddingBottom: spacing.md,
  },
  menuHeader: {
    backgroundColor: colors.ink,
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  menuTitle: {
    fontFamily: fontFamily.uiSemiBold,
    fontSize: fontSize.sheetTitle,
    color: colors.lavenderText,
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.inkSoft,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md + 2,
    justifyContent: 'center',
  },
  menuRowDisabled: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.inkSoft,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md + 2,
    justifyContent: 'center',
  },
  menuRowDivider: {
    borderTopWidth: 1,
    borderTopColor: colors.ink,
  },
  menuRowLabel: {
    fontFamily: fontFamily.uiMedium,
    fontSize: fontSize.sheetTitle,
    color: colors.surface,
  },
  paywallOverlay: {
    ...StyleSheet.absoluteFill,
    zIndex: 44,
  },
});
