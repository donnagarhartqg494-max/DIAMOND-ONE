import React, { useEffect, useMemo, useState } from "react";
import { SafeAreaView, View, Text, ScrollView, Pressable, TextInput, StatusBar, StyleSheet, ActivityIndicator, KeyboardAvoidingView, Platform } from "react-native";
import { createClient, Session } from "@supabase/supabase-js";
import "react-native-url-polyfill/auto";
import AsyncStorage from "@react-native-async-storage/async-storage";

type Tab = "Home" | "Social" | "Messages" | "Cloud" | "AI" | "Live" | "Control" | "ID";
type Profile = { id: string; username: string; display_name: string | null; avatar_url: string | null };
const C = { bg: "#05090F", panel: "#0B1420", panel2: "#101D2B", line: "#1B3042", cyan: "#39D9FF", text: "#F2F8FC", muted: "#8196A8", green: "#55E6B0", red: "#FF7185" };
const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
const supabase = supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey, {
  auth: { storage: AsyncStorage, autoRefreshToken: true, persistSession: true, detectSessionInUrl: false }
}) : null;

const modules: { id: Tab; icon: string; title: string; subtitle: string; tag: string }[] = [
  { id: "Social", icon: "◉", title: "Social", subtitle: "Публикации и люди", tag: "COMMUNITY" },
  { id: "Messages", icon: "✉", title: "Messenger", subtitle: "Личные и групповые чаты", tag: "CONNECT" },
  { id: "Cloud", icon: "☁", title: "Cloud", subtitle: "Твои файлы в одном месте", tag: "STORAGE" },
  { id: "AI", icon: "✳", title: "AI Studio", subtitle: "Твой интеллектуальный помощник", tag: "INTELLIGENCE" },
  { id: "Live", icon: "◉", title: "Live", subtitle: "Комнаты и совместные эфиры", tag: "TOGETHER" },
  { id: "Control", icon: "⌘", title: "Control", subtitle: "Подключённые устройства", tag: "DEVICES" }
];

function ActionButton({ label, onPress, disabled = false }: { label: string; onPress: () => void; disabled?: boolean }) {
  return <Pressable disabled={disabled} onPress={onPress} style={({ pressed }) => [s.action, disabled && { opacity: 0.4 }, pressed && { opacity: 0.7 }]}><Text style={s.actionText}>{label}</Text></Pressable>;
}
function Field({ value, onChangeText, placeholder, secureTextEntry = false, autoCapitalize = "none", keyboardType = "default" }: any) {
  return <TextInput value={value} onChangeText={onChangeText} placeholder={placeholder} placeholderTextColor={C.muted} secureTextEntry={secureTextEntry} autoCapitalize={autoCapitalize} keyboardType={keyboardType} style={s.field} autoCorrect={false} />;
}
function ModuleCard({ item, onPress }: { item: typeof modules[number]; onPress: () => void }) {
  return <Pressable onPress={onPress} style={({ pressed }) => [s.module, pressed && { borderColor: C.cyan, transform: [{ scale: 0.985 }] }]}>
    <View style={s.moduleTop}><Text style={s.moduleIcon}>{item.icon}</Text><Text style={s.tag}>{item.tag}</Text></View>
    <Text style={s.moduleTitle}>{item.title}</Text><Text style={s.moduleSub}>{item.subtitle}</Text>
    <View style={s.moduleBottom}><Text style={s.open}>ОТКРЫТЬ</Text><Text style={s.arrow}>↗</Text></View>
  </Pressable>;
}

export default function App() {
  const [tab, setTab] = useState<Tab>("Home");
  const [query, setQuery] = useState("");
  const [draft, setDraft] = useState("");
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [authMode, setAuthMode] = useState<"login" | "signup">("signup");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [authMessage, setAuthMessage] = useState("");
  const [authError, setAuthError] = useState(false);
  const [busy, setBusy] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const filtered = useMemo(() => modules.filter(m => (m.title + m.subtitle).toLowerCase().includes(query.toLowerCase())), [query]);
  const active = modules.find(m => m.id === tab);
  const handle = profile?.username || session?.user.email?.split("@")[0] || "guest";
  const go = (t: Tab) => { setTab(t); setQuery(""); };

  useEffect(() => {
    if (!supabase) { setCheckingSession(false); return; }
    let mounted = true;
    const loadProfile = async (current: Session) => {
      const { data } = await supabase.from("profiles").select("id, username, display_name, avatar_url").eq("id", current.user.id).maybeSingle();
      if (mounted) setProfile(data as Profile | null);
    };
    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      setSession(data.session);
      if (data.session) void loadProfile(data.session);
      setCheckingSession(false);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!mounted) return;
      setSession(nextSession);
      if (nextSession) void loadProfile(nextSession);
      else setProfile(null);
    });
    return () => { mounted = false; subscription.unsubscribe(); };
  }, []);

  const authenticate = async () => {
    setAuthMessage(""); setAuthError(false);
    if (!supabase) {
      setAuthError(true);
      setAuthMessage("Сначала подключи Supabase: добавь URL и anon key в секреты сборки. Инструкция есть в README.");
      return;
    }
    const cleanEmail = email.trim().toLowerCase();
    const cleanUsername = username.trim().toLowerCase().replace(/^@/, "");
    if (!cleanEmail || !password) { setAuthError(true); setAuthMessage("Заполни email и пароль."); return; }
    if (authMode === "signup") {
      if (cleanUsername.length < 3 || !/^[a-z0-9_]{3,20}$/.test(cleanUsername)) {
        setAuthError(true); setAuthMessage("Никнейм: 3–20 символов, только a–z, цифры и _."); return;
      }
      if (password.length < 8) { setAuthError(true); setAuthMessage("Пароль должен содержать минимум 8 символов."); return; }
    }
    setBusy(true);
    try {
      if (authMode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email: cleanEmail, password,
          options: { data: { username: cleanUsername, display_name: displayName.trim() || cleanUsername } }
        });
        if (error) throw error;
        if (data.session) {
          setSession(data.session);
          setAuthMessage("Аккаунт создан! Добро пожаловать в DIAMOND ID.");
          setAuthError(false);
        } else {
          setAuthMessage("Почти готово! Проверь почту и подтверди email, затем войди в аккаунт.");
          setAuthError(false);
          setAuthMode("login");
        }
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({ email: cleanEmail, password });
        if (error) throw error;
        setSession(data.session);
        setAuthMessage("Вход выполнен. Рады видеть тебя!");
        setAuthError(false);
      }
    } catch (e: any) {
      setAuthError(true);
      setAuthMessage(e?.message || "Не удалось выполнить вход. Попробуй ещё раз.");
    } finally { setBusy(false); }
  };

  const signOut = async () => {
    if (!supabase) return;
    setBusy(true);
    const { error } = await supabase.auth.signOut();
    setBusy(false);
    if (error) { setAuthError(true); setAuthMessage(error.message); return; }
    setAuthMessage("Ты вышел из DIAMOND ID.");
    setTab("Home");
  };

  return <SafeAreaView style={s.safe}>
    <StatusBar barStyle="light-content" backgroundColor={C.bg}/>
    <View style={s.header}>
      <Pressable onPress={() => go("Home")}><Text style={s.brand}>DIAMOND<Text style={s.brandAccent}> ONE</Text></Text><Text style={s.brandSub}>YOUR DIGITAL ECOSYSTEM</Text></Pressable>
      <Pressable onPress={() => go("ID")} style={s.avatar}><Text style={s.avatarText}>{handle.slice(0,1).toUpperCase()}</Text></Pressable>
    </View>
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
    <ScrollView contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">
      {tab === "Home" ? <>
        <View style={s.hero}><View style={s.heroGlow}/><Text style={s.eyebrow}>WELCOME TO YOUR SPACE</Text><Text style={s.heroTitle}>Всё твоё.{"\n"}В одном месте.</Text><Text style={s.heroSub}>Одна экосистема. Твои люди, файлы, идеи и устройства.</Text>
          <View style={s.statusRow}><View style={s.dot}/><Text style={s.statusText}>SYSTEM ONLINE</Text><Text style={s.version}>PREVIEW 1.1</Text></View>
        </View>
        <View style={s.sectionHead}><Text style={s.sectionTitle}>ТВОЯ ЭКОСИСТЕМА</Text><Text style={s.sectionCount}>06 MODULES</Text></View>
        <TextInput value={query} onChangeText={setQuery} placeholder="Найти раздел..." placeholderTextColor={C.muted} style={s.search}/>
        <View style={s.grid}>{filtered.map(m => <ModuleCard key={m.id} item={m} onPress={() => go(m.id)}/>)}</View>
        <Pressable onPress={() => go("ID")} style={s.accountBanner}><View style={s.accountOrb}><Text style={s.accountOrbText}>D</Text></View><View style={{ flex: 1 }}><Text style={s.noteTitle}>{session ? "DIAMOND ID подключён" : "Создай свой DIAMOND ID"}</Text><Text style={s.noteText}>{session ? "Твой единый аккаунт активен" : "Один аккаунт для всей экосистемы"}</Text></View><Text style={s.arrow}>↗</Text></Pressable>
      </> : tab === "ID" ? <View style={s.modulePage}>
        <Pressable onPress={() => go("Home")}><Text style={s.back}>← НА ГЛАВНУЮ</Text></Pressable>
        <Text style={s.pageEyebrow}>YOUR UNIVERSAL ACCOUNT</Text><Text style={s.pageTitle}>DIAMOND ID</Text>
        <Text style={s.pageSub}>Один аккаунт для всех сервисов DIAMOND.</Text>
        {checkingSession ? <View style={s.coming}><ActivityIndicator color={C.cyan}/><Text style={s.chatHint}>Проверяем сессию...</Text></View> : session ? <View style={s.authCard}>
          <View style={s.profileAvatar}><Text style={s.profileAvatarText}>{handle.slice(0,1).toUpperCase()}</Text></View>
          <Text style={s.profileName}>{profile?.display_name || handle}</Text><Text style={s.profileHandle}>@{handle}</Text>
          <View style={s.profileLine}/><Text style={s.profileLabel}>EMAIL</Text><Text style={s.profileValue}>{session.user.email}</Text>
          <Text style={s.profileLabel}>ACCOUNT ID</Text><Text style={s.profileValue}>{session.user.id.slice(0,8).toUpperCase()}</Text>
          <View style={{ marginTop: 22 }}><ActionButton label={busy ? "ВЫХОД..." : "ВЫЙТИ ИЗ АККАУНТА"} onPress={() => void signOut()} disabled={busy}/></View>
        </View> : <View style={s.authCard}>
          <Text style={s.authTitle}>{authMode === "signup" ? "Создать аккаунт" : "С возвращением"}</Text>
          <Text style={s.authSub}>{authMode === "signup" ? "Твой цифровой профиль начинается здесь." : "Войди, чтобы открыть свой DIAMOND ID."}</Text>
          {authMode === "signup" && <>
            <Text style={s.inputLabel}>ИМЯ</Text><Field value={displayName} onChangeText={setDisplayName} placeholder="Как тебя называть" autoCapitalize="words"/>
            <Text style={s.inputLabel}>УНИКАЛЬНЫЙ НИКНЕЙМ</Text><Field value={username} onChangeText={setUsername} placeholder="например, diamond_user"/>
          </>}
          <Text style={s.inputLabel}>EMAIL</Text><Field value={email} onChangeText={setEmail} placeholder="name@example.com" keyboardType="email-address"/>
          <Text style={s.inputLabel}>ПАРОЛЬ</Text><Field value={password} onChangeText={setPassword} placeholder="Минимум 8 символов" secureTextEntry/>
          {authMessage ? <Text style={[s.authMessage, authError && { color: C.red }]}>{authMessage}</Text> : null}
          <View style={{ marginTop: 16 }}><ActionButton label={busy ? "ПОДОЖДИ..." : authMode === "signup" ? "СОЗДАТЬ DIAMOND ID" : "ВОЙТИ"} onPress={() => void authenticate()} disabled={busy || checkingSession}/></View>
          <Pressable onPress={() => { setAuthMode(authMode === "signup" ? "login" : "signup"); setAuthMessage(""); setAuthError(false); }} style={s.switchAuth}><Text style={s.switchAuthText}>{authMode === "signup" ? "Уже есть аккаунт? " : "Ещё нет аккаунта? "}<Text style={{ color: C.cyan, fontWeight: "800" }}>{authMode === "signup" ? "Войти" : "Создать"}</Text></Text></Pressable>
          {!supabase && <Text style={s.setupHint}>BACKEND NOT CONFIGURED{"\n"}Добавь ключи Supabase — инструкция в README.</Text>}
        </View>}
      </View> : <View style={s.modulePage}>
        <Pressable onPress={() => go("Home")}><Text style={s.back}>← ВСЕ МОДУЛИ</Text></Pressable>
        <Text style={s.pageEyebrow}>{active?.tag}</Text><Text style={s.pageTitle}>{active?.title}</Text>
        <Text style={s.pageSub}>{active?.subtitle}</Text>
        <View style={s.coming}><Text style={s.comingIcon}>{active?.icon}</Text><Text style={s.comingTitle}>Модуль готовится к запуску</Text><Text style={s.comingText}>Мы уже заложили основу этого раздела. Следующий шаг — подключить реальные данные и функции.</Text><View style={s.progressTrack}><View style={s.progressFill}/></View><Text style={s.progressLabel}>FOUNDATION READY · INTEGRATION NEXT</Text></View>
        {tab === "AI" && <View style={s.chatBox}><Text style={s.sectionTitle}>AI PLAYGROUND</Text><Text style={s.chatHint}>Здесь появится подключённый AI-помощник.</Text><TextInput value={draft} onChangeText={setDraft} placeholder="Напиши сообщение..." placeholderTextColor={C.muted} style={s.search}/><ActionButton label="ОТПРАВИТЬ DEMO" onPress={() => setDraft("")}/></View>}
        {tab === "Control" && <Text style={s.chatHint}>Устройства будут добавляться только владельцем после подтверждения подключения.</Text>}
      </View>}
    </ScrollView>
    </KeyboardAvoidingView>
    <View style={s.nav}>{(["Home","Social","Messages","Cloud","AI","Live","Control"] as Tab[]).map((t, i) => <Pressable key={t} onPress={() => go(t)} style={s.navItem}><Text style={[s.navIcon, tab === t && s.navActive]}>{["⌂","◉","✉","☁","✳","◎","⌘"][i]}</Text><Text style={[s.navLabel, tab === t && s.navLabelActive]}>{t === "Messages" ? "Чаты" : t === "Control" ? "Устройства" : t === "Home" ? "Главная" : t === "Social" ? "Лента" : t === "Cloud" ? "Облако" : t === "AI" ? "AI" : "Live"}</Text></Pressable>)}</View>
  </SafeAreaView>;
}

const s = StyleSheet.create({
  safe:{flex:1,backgroundColor:C.bg},header:{height:68,paddingHorizontal:20,flexDirection:"row",alignItems:"center",justifyContent:"space-between",borderBottomWidth:1,borderColor:"#10202E"},brand:{color:C.text,fontSize:19,fontWeight:"900",letterSpacing:2},brandAccent:{color:C.cyan},brandSub:{color:C.muted,fontSize:8,letterSpacing:2,marginTop:3},avatar:{width:38,height:38,borderRadius:19,borderWidth:1,borderColor:C.cyan,alignItems:"center",justifyContent:"center",backgroundColor:C.panel2},avatarText:{color:C.cyan,fontWeight:"800"},content:{padding:18,paddingBottom:30},hero:{backgroundColor:C.panel,borderWidth:1,borderColor:C.line,borderRadius:24,padding:22,overflow:"hidden",marginBottom:26},heroGlow:{position:"absolute",width:180,height:180,borderRadius:90,backgroundColor:"#123B50",opacity:.45,right:-75,top:-90},eyebrow:{color:C.cyan,fontSize:9,fontWeight:"800",letterSpacing:2},heroTitle:{color:C.text,fontSize:36,fontWeight:"900",lineHeight:40,marginTop:16,letterSpacing:-1},heroSub:{color:C.muted,fontSize:13,lineHeight:20,marginTop:12,maxWidth:260},statusRow:{flexDirection:"row",alignItems:"center",marginTop:24},dot:{width:7,height:7,borderRadius:4,backgroundColor:C.green,marginRight:8},statusText:{color:C.green,fontSize:9,fontWeight:"800",letterSpacing:1.5},version:{color:C.muted,fontSize:9,marginLeft:"auto",letterSpacing:1},sectionHead:{flexDirection:"row",justifyContent:"space-between",alignItems:"center",marginBottom:12},sectionTitle:{color:C.text,fontSize:11,fontWeight:"900",letterSpacing:1.4},sectionCount:{color:C.muted,fontSize:9,letterSpacing:1},search:{height:46,backgroundColor:C.panel,borderWidth:1,borderColor:C.line,borderRadius:13,paddingHorizontal:14,color:C.text,marginBottom:14,fontSize:13},grid:{flexDirection:"row",flexWrap:"wrap",justifyContent:"space-between"},module:{width:"48.2%",minHeight:152,backgroundColor:C.panel,borderWidth:1,borderColor:C.line,borderRadius:18,padding:14,marginBottom:12},moduleTop:{flexDirection:"row",alignItems:"center",justifyContent:"space-between"},moduleIcon:{fontSize:22,color:C.cyan},tag:{fontSize:7,color:C.muted,letterSpacing:1,fontWeight:"800"},moduleTitle:{color:C.text,fontSize:17,fontWeight:"800",marginTop:16},moduleSub:{color:C.muted,fontSize:10,lineHeight:15,marginTop:5,minHeight:30},moduleBottom:{flexDirection:"row",justifyContent:"space-between",alignItems:"center",marginTop:12},open:{color:C.cyan,fontSize:8,fontWeight:"900",letterSpacing:1.2},arrow:{color:C.cyan,fontSize:16},accountBanner:{flexDirection:"row",alignItems:"center",backgroundColor:"#0C1C29",borderRadius:16,borderWidth:1,borderColor:"#17374A",padding:14,marginTop:6},accountOrb:{width:38,height:38,borderRadius:19,backgroundColor:"#103247",borderWidth:1,borderColor:C.cyan,alignItems:"center",justifyContent:"center",marginRight:12},accountOrbText:{color:C.cyan,fontSize:18,fontWeight:"900"},noteTitle:{color:C.text,fontSize:12,fontWeight:"800"},noteText:{color:C.muted,fontSize:10,lineHeight:16,marginTop:4},nav:{height:66,borderTopWidth:1,borderColor:"#10202E",backgroundColor:"#070D15",flexDirection:"row",alignItems:"center",justifyContent:"space-around",paddingHorizontal:3},navItem:{alignItems:"center",justifyContent:"center",flex:1},navIcon:{fontSize:18,color:C.muted},navActive:{color:C.cyan},navLabel:{fontSize:8,color:C.muted,marginTop:4},navLabelActive:{color:C.cyan,fontWeight:"800"},modulePage:{paddingTop:8},back:{color:C.cyan,fontSize:10,fontWeight:"900",letterSpacing:1.2,marginBottom:34},pageEyebrow:{color:C.cyan,fontSize:9,fontWeight:"900",letterSpacing:2},pageTitle:{color:C.text,fontSize:34,fontWeight:"900",marginTop:8},pageSub:{color:C.muted,fontSize:13,marginTop:8},coming:{backgroundColor:C.panel,borderWidth:1,borderColor:C.line,borderRadius:22,padding:22,marginTop:28,alignItems:"flex-start"},comingIcon:{color:C.cyan,fontSize:32},comingTitle:{color:C.text,fontSize:18,fontWeight:"800",marginTop:18},comingText:{color:C.muted,fontSize:12,lineHeight:19,marginTop:8},progressTrack:{height:4,backgroundColor:C.line,borderRadius:4,width:"100%",marginTop:22,overflow:"hidden"},progressFill:{height:4,width:"38%",backgroundColor:C.cyan,borderRadius:4},progressLabel:{color:C.cyan,fontSize:8,fontWeight:"900",letterSpacing:1.2,marginTop:10},chatBox:{marginTop:22,backgroundColor:C.panel,borderRadius:18,padding:16,borderWidth:1,borderColor:C.line},chatHint:{color:C.muted,fontSize:11,lineHeight:18,marginTop:10},action:{backgroundColor:C.cyan,borderRadius:12,padding:15,alignItems:"center"},actionText:{color:"#031018",fontSize:10,fontWeight:"900",letterSpacing:1},authCard:{backgroundColor:C.panel,borderWidth:1,borderColor:C.line,borderRadius:22,padding:20,marginTop:26},authTitle:{color:C.text,fontSize:22,fontWeight:"900"},authSub:{color:C.muted,fontSize:12,lineHeight:18,marginTop:7,marginBottom:18},inputLabel:{color:C.cyan,fontSize:9,fontWeight:"900",letterSpacing:1.3,marginTop:13,marginBottom:7},field:{height:48,backgroundColor:C.panel2,borderWidth:1,borderColor:C.line,borderRadius:12,paddingHorizontal:13,color:C.text,fontSize:13},authMessage:{color:C.green,fontSize:11,lineHeight:17,marginTop:14},switchAuth:{alignItems:"center",paddingTop:18,paddingBottom:4},switchAuthText:{color:C.muted,fontSize:11},setupHint:{color:"#E5B86B",fontSize:9,lineHeight:15,textAlign:"center",marginTop:16,letterSpacing:.6},profileAvatar:{width:74,height:74,borderRadius:37,backgroundColor:"#103247",borderWidth:2,borderColor:C.cyan,alignItems:"center",justifyContent:"center",alignSelf:"center"},profileAvatarText:{color:C.cyan,fontSize:30,fontWeight:"900"},profileName:{color:C.text,fontSize:21,fontWeight:"900",textAlign:"center",marginTop:14},profileHandle:{color:C.cyan,fontSize:12,textAlign:"center",marginTop:5},profileLine:{height:1,backgroundColor:C.line,marginVertical:22},profileLabel:{color:C.muted,fontSize:9,fontWeight:"900",letterSpacing:1.2,marginTop:13},profileValue:{color:C.text,fontSize:13,marginTop:5}
});
