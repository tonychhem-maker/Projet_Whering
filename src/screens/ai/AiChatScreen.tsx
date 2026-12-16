import Ionicons from '@expo/vector-icons/Ionicons';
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
  type ScrollViewInstance,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  createInitialHistory,
  PLAN_TOOL_NAMES,
  PLAN_TOOLS,
  restoreBaseSystemPrompt,
  runAssistantTurn,
  withPlanScope,
} from '../../ai/orchestrator';
import {
  deriveResultCards,
  type ItemLite,
  type OutfitCard,
  type SuggestionCard,
} from '../../ai/resultCards';
import type { AiUiMessage, ChatAttachment, ChatContentPart, ChatMessage } from '../../ai/types';
import PhotoVisual from '../../components/PhotoVisual';
import SlidingTabs from '../../components/SlidingTabs';
import { AnimatedMount, useSheetAnimation } from '../../components/ScreenTransition';
import {
  addAiCredits,
  appendAiMessage,
  consumeAiCredit,
  navigateTo,
  setAiHistory,
  unlockAiFeatureWithCredits,
  useAppState,
} from '../../store/appStore';
import { colors, fontFamily, fontSize, radius, spacing } from '../../theme/tokens';
import { formatProfileForPrompt } from '../../utils/profile';
import { fetchWeatherForecast } from '../../utils/weather';
import { PaywallScreen, RechargeModal } from './AiPaywall';
import AiAttachSheet from './AiAttachSheet';
import AiResultsDrawer from './AiResultsDrawer';

type Props = {
  onClose: () => void;
};

type TabKey = 'free' | 'plan' | 'live';

const TOOL_STATUS: Record<string, string> = {
  list_wardrobe_items: 'Checking your wardrobe…',
  get_wardrobe_item: 'Checking your wardrobe…',
  add_wardrobe_item: 'Adding to your wardrobe…',
  update_wardrobe_item: 'Updating your wardrobe…',
  delete_wardrobe_item: 'Updating your wardrobe…',
  list_outfits: 'Reviewing your outfits…',
  get_outfit: 'Reviewing your outfits…',
  create_outfit: 'Creating your outfit…',
  update_outfit: 'Updating your outfit…',
  delete_outfit: 'Updating your outfit…',
  suggest_random_outfit: 'Picking pieces from your wardrobe…',
  suggest_outfit: 'Putting an outfit together…',
  get_calendar: 'Checking your calendar…',
  get_day: 'Checking your calendar…',
  plan_outfit: 'Planning your outfit…',
  unplan_outfit: 'Updating your calendar…',
  add_calendar_event: 'Adding to your calendar…',
  delete_calendar_event: 'Updating your calendar…',
  add_day_selfie: 'Saving your selfie…',
  list_wishlist: 'Checking your wishlist…',
  add_wishlist_item: 'Updating your wishlist…',
  remove_wishlist_item: 'Updating your wishlist…',
  search_thoughts: 'Reading Whering thoughts…',
  read_thought: 'Reading Whering thoughts…',
  list_community_posts: 'Checking the community…',
  set_community_filter: 'Updating your feed…',
  toggle_like: 'Updating the community…',
  toggle_follow: 'Updating the community…',
  add_community_item_to_wardrobe: 'Importing this piece…',
  navigate: 'Opening the screen…',
  get_wardrobe_stats: 'Checking your stats…',
  get_credits: 'Checking your credits…',
  log_wear: 'Logging your wear…',
  get_weather_forecast: 'Checking the weather…',
  get_style_profile: 'Reading your style profile…',
  update_style_profile: 'Updating your style profile…',
  create_packing_list: 'Building your packing list…',
  list_packing_lists: 'Checking your packing lists…',
  update_packing_list: 'Updating your packing list…',
  delete_packing_list: 'Updating your packing lists…',
};

function thinkingStatusForTool(name: string): string {
  return TOOL_STATUS[name] ?? 'Working on it…';
}

function AttachmentPreview({ attachment, size = 36 }: { attachment: ChatAttachment; size?: number }) {
  if (attachment.kind === 'item') {
    return (
      <PhotoVisual
        image={attachment.image}
        uri={attachment.customImageUri}
        width={size}
        height={size}
        fit="contain"
        style={{ borderRadius: size / 2 }}
      />
    );
  }
  return (
    <Image
      source={{ uri: attachment.dataUrl }}
      style={{ width: size, height: size, borderRadius: size / 2 }}
      resizeMode="cover"
    />
  );
}

function buildUserContent(
  userText: string,
  attach: ChatAttachment | null,
  planContext: string,
): string | ChatContentPart[] {
  const attachmentText = attach
    ? attach.kind === 'item'
      ? `\n\n(Attached wardrobe item: ${attach.name}, id: ${attach.itemId}, category: ${attach.category})`
      : `\n\n(Attached uploaded photo: ${attach.name})`
    : '';
  const text = `${userText}${attachmentText}${planContext}`;
  const imageUrl = attach
    ? attach.kind === 'upload'
      ? attach.dataUrl
      : attach.customImageUri
    : undefined;
  if (imageUrl) {
    return [
      { type: 'text', text },
      { type: 'image_url', image_url: { url: imageUrl } },
    ];
  }
  return text;
}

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

function ThinkingText({ label = 'Thinking…' }: { label?: string }) {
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
  return <Animated.Text style={[styles.thinking, { opacity }]}>{label}</Animated.Text>;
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
      accessibilityLabel={listening ? 'Stop listening' : 'Talk to the AI'}
      style={styles.voiceBar}
      onPress={onToggle}
    >
      <Pressable accessibilityLabel="Change piece" style={styles.voiceCamera} onPress={onCamera}>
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
  onProfile,
  onPacking,
}: {
  credits: number;
  unlocked: boolean;
  onClose: () => void;
  onRecharge: () => void;
  onBuy: () => void;
  onProfile: () => void;
  onPacking: () => void;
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
        <Pressable style={[styles.menuRow, styles.menuRowDivider]} onPress={() => close(onProfile)}>
          <Text style={styles.menuRowLabel}>Style profile</Text>
        </Pressable>
        <Pressable style={[styles.menuRow, styles.menuRowDivider]} onPress={() => close(onPacking)}>
          <Text style={styles.menuRowLabel}>Packing assistant</Text>
        </Pressable>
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

export default function AiChatScreen({ onClose }: Props) {
  const insets = useSafeAreaInsets();
  const appState = useAppState();
  const credits = appState.ai.credits;
  const unlocked = appState.ai.unlocked;
  const messages = appState.ai.messages;
  const [tab, setTab] = useState<TabKey>('free');
  const [thinking, setThinking] = useState(false);
  const [thinkingStep, setThinkingStep] = useState('Thinking…');
  const [drawerMessageId, setDrawerMessageId] = useState<string | null>(null);
  const [input, setInput] = useState('');
  const [voiceMode, setVoiceMode] = useState(false);
  const [listening, setListening] = useState(false);
  const [attachment, setAttachment] = useState<ChatAttachment | null>(null);
  const [attachSheetOpen, setAttachSheetOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [rechargeOpen, setRechargeOpen] = useState(false);
  const [paywallOpen, setPaywallOpen] = useState(false);
  const [pending, setPending] = useState<{ text: string; attach: ChatAttachment | null } | null>(null);
  const [selectedPlanDay, setSelectedPlanDay] = useState(2);
  const [liveMuted, setLiveMuted] = useState(false);
  const [liveTranscripts, setLiveTranscripts] = useState<{ id: string; role: 'user' | 'ai'; text: string }[]>([]);
  const [exitingId, setExitingId] = useState<string | null>(null);
  const liveTimers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const plannedDays = new Set(
    appState.plans
      .filter((plan) => plan.date.startsWith('2026-12-'))
      .map((plan) => Number(plan.date.slice(8, 10))),
  );
  const selectedPlanDate = `2026-12-${String(selectedPlanDay).padStart(2, '0')}`;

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

  const scrollRef = useRef<ScrollViewInstance | null>(null);

  useEffect(() => () => {
    liveTimers.current.forEach(clearTimeout);
  }, []);

  useEffect(() => {
    if (messages.length === 0) return undefined;
    const timer = setTimeout(() => {
      try {
        scrollRef.current?.scrollToEnd({ animated: false });
      } catch {
        // ScrollView unmounted
      }
    }, 90);
    return () => clearTimeout(timer);
  }, [messages.length]);

  const scrollToEnd = () => {
    setTimeout(() => {
      try {
        scrollRef.current?.scrollToEnd({ animated: true });
      } catch {
        // ScrollView unmounted (tab switch) - nothing to scroll.
      }
    }, 120);
  };

  const appendMessages = (newMessages: AiUiMessage[]) => {
    newMessages.forEach((message) => appendAiMessage(message));
    scrollToEnd();
  };

  const doSend = async (rawText: string, attach: ChatAttachment | null) => {
    const text = rawText.trim();
    if (!text && !attach) return;
    if (!consumeAiCredit()) {
      setPending({ text: rawText, attach });
      setRechargeOpen(true);
      return;
    }
    const isPlan = tab === 'plan';
    const scope: AiUiMessage['scope'] = isPlan ? 'plan' : 'free';
    const userText = text || (isPlan ? 'Suggest an outfit for the selected day.' : 'Give me styling advice for this piece.');
    appendMessages([
      {
        id: `${Date.now()}-u`,
        role: 'user',
        scope,
        text: userText,
        ...(attach ? { attachment: attach } : {}),
        createdAt: Date.now(),
      },
    ]);
    setInput('');
    setAttachment(null);
    setThinking(true);
    setThinkingStep('Thinking…');

    const profileContext = formatProfileForPrompt(appState.profile);
    let weatherContext = '';
    if (isPlan && appState.profile.city) {
      try {
        const forecast = await fetchWeatherForecast(appState.profile.city);
        const days = forecast.daily
          .slice(0, 8)
          .map((day) => {
            const rain = day.precipitation >= 40 ? `, ${Math.round(day.precipitation)}% rain` : '';
            return `${day.date}: ${Math.round(day.tmin)}–${Math.round(day.tmax)}°C ${day.condition}${rain}`;
          })
          .join('; ');
        weatherContext = `\n\n(Weather forecast for ${forecast.destination}: ${days})`;
      } catch {
        // Weather is an optional context; the model can still call get_weather_forecast.
      }
    }
    const planContext = isPlan
      ? `\n\n(Plan tab context — currently selected day: ${selectedPlanDate}, ${planWeekday})${weatherContext}${profileContext}`
      : profileContext;
    const baseHistory: ChatMessage[] =
      appState.ai.history.length > 0 ? appState.ai.history : createInitialHistory();
    const historyBase = isPlan ? withPlanScope(baseHistory) : baseHistory;
    const nextHistory: ChatMessage[] = [
      ...historyBase,
      { role: 'user', content: buildUserContent(userText, attach, planContext) },
    ];

    try {
      const result = await runAssistantTurn({
        history: nextHistory,
        tools: isPlan ? PLAN_TOOLS : undefined,
        allowedTools: isPlan ? PLAN_TOOL_NAMES : undefined,
        maxSteps: isPlan ? 16 : 12,
        onToolStart: (name) => setThinkingStep(thinkingStatusForTool(name)),
        onStatus: (status) => setThinkingStep(status),
      });
      setAiHistory(isPlan ? restoreBaseSystemPrompt(result.history) : result.history);
      setThinking(false);
      const assistantMessage: AiUiMessage = {
        id: `${Date.now()}-a`,
        role: 'assistant',
        scope,
        text: result.reply,
        toolEvents: result.toolEvents,
        createdAt: Date.now(),
      };
      appendMessages([assistantMessage]);
    } catch (error) {
      setThinking(false);
      addAiCredits(1);
      const detail = error instanceof Error ? error.message : 'Unknown error';
      appendMessages([
        {
          id: `${Date.now()}-err`,
          role: 'assistant',
          scope,
          text: `Sorry, I couldn't complete that request. ${detail}`,
          createdAt: Date.now(),
        },
      ]);
    }
  };

  const sendPrompt = (rawText: string, attach: ChatAttachment | null) => {
    if (thinking) return;
    if (credits <= 0) {
      setPending({ text: rawText, attach });
      setRechargeOpen(true);
      return;
    }
    void doSend(rawText, attach);
  };

  const handleRechargeContinue = (packCredits: number) => {
    addAiCredits(packCredits);
    setRechargeOpen(false);
    if (pending) {
      const p = pending;
      setPending(null);
      setTimeout(() => {
        void doSend(p.text, p.attach);
      }, 150);
    }
  };

  const handlePurchase = (packCredits: number) => {
    const newBalance = unlockAiFeatureWithCredits(packCredits);
    setPaywallOpen(false);
    appendMessages([
      {
        id: `${Date.now()}-welcome`,
        role: 'assistant',
        text: `Welcome aboard! The AI Stylist feature is unlocked — you now have ${newBalance} credits.`,
        createdAt: Date.now(),
      },
    ]);
  };

  const openAttachSheet = () => setAttachSheetOpen(true);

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
  const drawerMessage = drawerMessageId
    ? messages.find((message) => message.id === drawerMessageId) ?? null
    : null;
  const drawerCards = drawerMessage
    ? deriveResultCards(drawerMessage.id, drawerMessage.toolEvents, appState)
    : [];

  const renderMessage = (message: AiUiMessage) => {
    if (message.role === 'user') {
      return (
        <View key={message.id} style={styles.userRow}>
          <View style={styles.userBubble}>
            {message.attachment ? (
              <View style={styles.messageAttachment}>
                <AttachmentPreview attachment={message.attachment} size={34} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.messageAttachmentLabel}>
                    {message.attachment.kind === 'item' ? 'Wardrobe piece' : 'Uploaded photo'}
                  </Text>
                  <Text style={styles.messageAttachmentName} numberOfLines={1}>
                    {message.attachment.name}
                  </Text>
                </View>
              </View>
            ) : null}
            <Text style={styles.userBubbleText}>{message.text}</Text>
          </View>
        </View>
      );
    }
    const cards = deriveResultCards(message.id, message.toolEvents, appState);
    const outfitCards = cards.filter(
      (card): card is SuggestionCard | OutfitCard =>
        card.kind === 'suggestion' ||
        (card.kind === 'outfit' && card.role !== 'listed' && !card.removed),
    );
    const previewItems: ItemLite[] = [];
    const seenPreviewItems = new Set<string>();
    for (const card of outfitCards) {
      for (const item of card.items) {
        if (seenPreviewItems.has(item.id)) continue;
        seenPreviewItems.add(item.id);
        previewItems.push(item);
        if (previewItems.length >= 6) break;
      }
      if (previewItems.length >= 6) break;
    }
    const firstOutfitCard = outfitCards[0];
    const previewTitle =
      firstOutfitCard?.kind === 'suggestion'
        ? firstOutfitCard.title
        : firstOutfitCard?.kind === 'outfit'
          ? firstOutfitCard.name
          : 'Outfit proposal';
    return (
      <View key={message.id} style={styles.aiColumn}>
        <View style={styles.aiRow}>
          <View style={styles.aiBubble}>
            <Text style={styles.aiBubbleText}>{message.text}</Text>
          </View>
        </View>
        {previewItems.length > 0 ? (
          <Pressable
            accessibilityLabel="Preview outfit products"
            style={styles.inlineOutfitCard}
            onPress={() => setDrawerMessageId(message.id)}
          >
            <View style={styles.inlineOutfitHeader}>
              <Ionicons name="shirt-outline" size={15} color={colors.ink} />
              <Text style={styles.inlineOutfitTitle} numberOfLines={1}>
                {previewTitle}
              </Text>
              <Text style={styles.inlineOutfitCount}>
                {previewItems.length} {previewItems.length === 1 ? 'piece' : 'pieces'}
              </Text>
              <Ionicons name="chevron-forward" size={15} color={colors.ink} />
            </View>
            <View style={styles.inlineProductsRow}>
              {previewItems.map((item) => (
                <View key={item.id} style={styles.inlineProductTile}>
                  <PhotoVisual
                    image={item.image}
                    uri={item.customImageUri}
                    width={58}
                    height={58}
                    fit="contain"
                    style={styles.inlineProductVisual}
                  />
                  <Text style={styles.inlineProductName} numberOfLines={2}>
                    {item.name}
                  </Text>
                </View>
              ))}
            </View>
          </Pressable>
        ) : null}
        {cards.length > 0 ? (
          <Pressable
            style={styles.resultsPill}
            onPress={() => setDrawerMessageId(message.id)}
          >
            <Ionicons name="images-outline" size={14} color={colors.ink} />
            <Text style={styles.resultsPillLabel}>
              View results · {cards.length}
            </Text>
            <Ionicons name="chevron-forward" size={14} color={colors.ink} />
          </Pressable>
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
          {thinking ? <ThinkingText label={thinkingStep} /> : null}
        </View>
      )}
    </ScrollView>
  );

  const planMessages = messages.filter((message) => message.scope === 'plan');

  const planContent = (
    <ScrollView ref={scrollRef} showsVerticalScrollIndicator={false} contentContainerStyle={styles.planScroll}>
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
        </View>
      ) : (
        <Text style={styles.planHint}>
          Tap a day, then ask me below to create an outfit, plan your week or remove a plan.
        </Text>
      )}
      {planMessages.length > 0 ? (
        <View style={styles.planMessages}>
          {planMessages.map((message) => (
            <AnimatedMount key={message.id} translateFrom={8}>
              {renderMessage(message)}
            </AnimatedMount>
          ))}
        </View>
      ) : null}
      {thinking ? <ThinkingText label={thinkingStep} /> : null}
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
          accessibilityLabel="Replay video"
          onPress={() => player.replay()}
        >
          <Ionicons name="camera-reverse-outline" size={21} color={colors.surface} />
        </Pressable>
        <Pressable accessibilityLabel={liveMuted ? 'Unmute' : 'Mute'} onPress={() => setLiveMuted((v) => !v)}>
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
        <Pressable accessibilityLabel="Close AI stylist" style={styles.headerButton} onPress={onClose}>
          <Ionicons name="close" size={26} color={colors.ink} />
        </Pressable>
        <Text style={styles.headerTitle}>AI Stylist</Text>
        <Pressable accessibilityLabel="AI stylist menu" style={styles.headerButton} onPress={() => setMenuOpen(true)}>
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

      {/* Composer — same bar in Free Chat and Plan, voice bar in Live View */}
      <View style={[styles.composerWrap, { paddingBottom: insets.bottom + spacing.md }]}>
        {tab !== 'live' ? (
          <>
            {attachment ? (
              <View style={styles.attachChip}>
                <AttachmentPreview attachment={attachment} size={38} />
                <Text style={styles.attachName} numberOfLines={1}>{attachment.name}</Text>
                <Pressable accessibilityLabel="Remove piece" onPress={() => setAttachment(null)}>
                  <Ionicons name="close" size={18} color={colors.ink} />
                </Pressable>
              </View>
            ) : null}

            {voiceMode ? (
              <VoiceBar listening={listening} onToggle={toggleListening} onCamera={openAttachSheet} />
            ) : (
              <View style={styles.composerPill}>
                <Pressable accessibilityLabel="Attach a piece" onPress={openAttachSheet}>
                  <Ionicons name="add-circle-outline" size={27} color={colors.ink} />
                </Pressable>
                <TextInput
                  value={input}
                  onChangeText={setInput}
                  placeholder={tab === 'plan' ? 'Plan an outfit…' : 'What should we style?'}
                  placeholderTextColor={colors.textSecondary}
                  style={styles.composerInput}
                  onSubmitEditing={() => sendPrompt(input, attachment)}
                  returnKeyType="send"
                />
                {input.trim().length > 0 || attachment ? (
                  <Pressable
                    accessibilityLabel="Send"
                    style={styles.sendButton}
                    onPress={() => sendPrompt(input, attachment)}
                  >
                    <Ionicons name="arrow-up" size={19} color={colors.ink} />
                  </Pressable>
                ) : (
                  <>
                    <Pressable accessibilityLabel="Mic" onPress={() => setVoiceMode(true)}>
                      <Ionicons name="mic-outline" size={23} color={colors.ink} />
                    </Pressable>
                    <Pressable
                      accessibilityLabel="Voice mode"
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
          onProfile={() => {
            setMenuOpen(false);
            navigateTo('profile');
          }}
          onPacking={() => {
            setMenuOpen(false);
            navigateTo('packing');
          }}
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
        <RechargeModal
          credits={credits}
          onClose={() => setRechargeOpen(false)}
          onContinue={handleRechargeContinue}
        />
      ) : null}

      {paywallOpen ? (
        <View style={styles.paywallOverlay}>
          <PaywallScreen onClose={() => setPaywallOpen(false)} onPurchase={handlePurchase} />
        </View>
      ) : null}

      {drawerMessage && drawerCards.length > 0 ? (
        <AiResultsDrawer
          message={drawerMessage}
          cards={drawerCards}
          onClose={() => setDrawerMessageId(null)}
        />
      ) : null}

      {attachSheetOpen ? (
        <AiAttachSheet
          onClose={() => setAttachSheetOpen(false)}
          onAttach={(next) => setAttachment(next)}
        />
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
  content: {
    flex: 1,
    position: 'relative',
    zIndex: 1,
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
  messageAttachment: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.bgAlt,
    borderRadius: radius.field,
    padding: 6,
    marginBottom: spacing.xs,
  },
  messageAttachmentLabel: {
    fontFamily: fontFamily.monoBold,
    fontSize: 9,
    letterSpacing: 0.8,
    color: colors.textSecondary,
    textTransform: 'uppercase',
  },
  messageAttachmentName: {
    fontFamily: fontFamily.uiMedium,
    fontSize: 13,
    color: colors.ink,
    marginTop: 1,
  },
  aiColumn: {
    alignItems: 'flex-start',
    gap: spacing.xs,
  },
  aiRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.sm,
  },
  resultsPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    height: 32,
    marginLeft: 2,
  },
  inlineOutfitCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    padding: spacing.sm,
    marginLeft: 2,
    maxWidth: '94%',
    gap: spacing.xs,
  },
  inlineOutfitHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  inlineOutfitTitle: {
    flex: 1,
    fontFamily: fontFamily.uiSemiBold,
    fontSize: 13,
    color: colors.ink,
  },
  inlineOutfitCount: {
    fontFamily: fontFamily.monoRegular,
    fontSize: 10,
    color: colors.textSecondary,
  },
  inlineProductsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  inlineProductTile: {
    width: 66,
    alignItems: 'center',
    gap: 3,
  },
  inlineProductVisual: {
    borderRadius: radius.field,
    backgroundColor: colors.bgAlt,
  },
  inlineProductName: {
    fontFamily: fontFamily.uiRegular,
    fontSize: 10,
    lineHeight: 13,
    color: colors.ink,
    textAlign: 'center',
  },
  resultsPillLabel: {
    fontFamily: fontFamily.uiSemiBold,
    fontSize: 13,
    color: colors.ink,
  },
  aiBubble: {
    backgroundColor: colors.ink,
    borderRadius: 18,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    maxWidth: '84%',
  },
  aiBubbleText: {
    fontFamily: fontFamily.uiRegular,
    fontSize: 15,
    lineHeight: 21,
    color: colors.surface,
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
    marginTop: spacing.xl,
  },
  planMessages: {
    marginTop: spacing.lg,
    gap: spacing.md,
    paddingBottom: spacing.md,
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
    position: 'relative',
    zIndex: 2,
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

