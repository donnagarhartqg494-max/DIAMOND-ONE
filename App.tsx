import React, { useMemo, useState } from "react";
import { SafeAreaView, View, Text, ScrollView, Pressable, TextInput, StatusBar, StyleSheet } from "react-native";

type Tab = "Home" | "Social" | "Messages" | "Cloud" | "AI" | "Live" | "Control";
const C = { bg: "#05090F", panel: "#0B1420", panel2: "#101D2B", line: "#1B3042", cyan: "#39D9FF", text: "#F2F8FC", muted: "#8196A8", green: "#55E6B0" };

const modules: { id: Tab; icon: string; title: string; subtitle: string; tag: string }[] = [
  { id: "Social", icon: "◉", title: "Social", subtitle: "Публикации и люди", tag: "COMMUNITY" },
  { id: "Messages", icon: "✉", title: "Messenger", subtitle: "Личные и групповые чаты", tag: "CONNECT" },
  { id: "Cloud", icon: "☁", title: "Cloud", subtitle: "Твои файлы в одном месте", tag: "STORAGE" },
  { id: "AI", icon: "✳", title: "AI Studio", subtitle: "Твой интеллектуальный помощник", tag: "INTELLIGENCE" },
  { id: "Live", icon: "◉", title: "Live", subtitle: "Комнаты и совместные эфиры", tag: "TOGETHER" },
  { id: "Control", icon: "⌘", title: "Control", subtitle: "Подключённые устройства", tag: "DEVICES" }
];

function ActionButton({ label, onPress }: { label: string; onPress: () => void }) {
  return <Pressable onPress={onPress} style={({ pressed }) => [s.action, pressed && { opacity: 0.7 }]}><Text style={s.actionText}>{label}</Text></Pressable>;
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
  const [handle, setHandle] = useState("guest");
  const [draft, setDraft] = useState("");
  const filtered = useMemo(() => modules.filter(m => (m.title + m.subtitle).toLowerCase().includes(query.toLowerCase())), [query]);
  const active = modules.find(m => m.id === tab);
  const go = (t: Tab) => { setTab(t); setQuery(""); };
  return <SafeAreaView style={s.safe}>
    <StatusBar barStyle="light-content" backgroundColor={C.bg}/>
    <View style={s.header}>
      <Pressable onPress={() => go("Home")}><Text style={s.brand}>DIAMOND<Text style={s.brandAccent}> ONE</Text></Text><Text style={s.brandSub}>YOUR DIGITAL ECOSYSTEM</Text></Pressable>
      <View style={s.avatar}><Text style={s.avatarText}>{handle.slice(0,1).toUpperCase()}</Text></View>
    </View>
    <ScrollView contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">
      {tab === "Home" ? <>
        <View style={s.hero}><View style={s.heroGlow}/><Text style={s.eyebrow}>WELCOME TO YOUR SPACE</Text><Text style={s.heroTitle}>Всё твоё.{ "\n" }В одном месте.</Text><Text style={s.heroSub}>Одна экосистема. Твои люди, файлы, идеи и устройства.</Text>
          <View style={s.statusRow}><View style={s.dot}/><Text style={s.statusText}>SYSTEM ONLINE</Text><Text style={s.version}>PREVIEW 1.0</Text></View>
        </View>
        <View style={s.sectionHead}><Text style={s.sectionTitle}>ТВОЯ ЭКОСИСТЕМА</Text><Text style={s.sectionCount}>06 MODULES</Text></View>
        <TextInput value={query} onChangeText={setQuery} placeholder="Найти раздел..." placeholderTextColor={C.muted} style={s.search}/>
        <View style={s.grid}>{filtered.map(m => <ModuleCard key={m.id} item={m} onPress={() => go(m.id)}/>)}</View>
        <View style={s.note}><Text style={s.noteIcon}>✦</Text><View style={{ flex: 1 }}><Text style={s.noteTitle}>Один аккаунт. Много возможностей.</Text><Text style={s.noteText}>Это первая сборка DIAMOND ONE. Модули будут подключаться постепенно.</Text></View></View>
      </> : <View style={s.modulePage}>
        <Pressable onPress={() => go("Home")}><Text style={s.back}>← ВСЕ МОДУЛИ</Text></Pressable>
        <Text style={s.pageEyebrow}>{active?.tag ?? "DIAMOND ID"}</Text><Text style={s.pageTitle}>{active?.title ?? "DIAMOND ONE"}</Text>
        <Text style={s.pageSub}>{active?.subtitle}</Text>
        <View style={s.coming}><Text style={s.comingIcon}>{active?.icon}</Text><Text style={s.comingTitle}>Модуль готовится к запуску</Text><Text style={s.comingText}>Мы уже заложили основу этого раздела. Следующий шаг — подключить реальные данные и функции.</Text><View style={s.progressTrack}><View style={s.progressFill}/></View><Text style={s.progressLabel}>FOUNDATION READY · INTEGRATION NEXT</Text></View>
        {tab === "AI" && <View style={s.chatBox}><Text style={s.sectionTitle}>AI PLAYGROUND</Text><Text style={s.chatHint}>Демонстрационный интерфейс. Для настоящих ответов подключим AI API.</Text><TextInput value={draft} onChangeText={setDraft} placeholder="Напиши сообщение..." placeholderTextColor={C.muted} style={s.search}/><ActionButton label="ОТПРАВИТЬ DEMO" onPress={() => setDraft("")}/></View>}
        {tab === "Control" && <Text style={s.chatHint}>Устройства будут добавляться только владельцем после подтверждения подключения.</Text>}
      </View>}
    </ScrollView>
    <View style={s.nav}>{(["Home","Social","Messages","Cloud","AI","Live","Control"] as Tab[]).map((t, i) => <Pressable key={t} onPress={() => go(t)} style={s.navItem}><Text style={[s.navIcon, tab === t && s.navActive]}>{["⌂","◉","✉","☁","✳","◎","⌘"][i]}</Text><Text style={[s.navLabel, tab === t && s.navLabelActive]}>{t === "Messages" ? "Чаты" : t === "Control" ? "Устройства" : t === "Home" ? "Главная" : t === "Social" ? "Лента" : t === "Cloud" ? "Облако" : t === "AI" ? "AI" : "Live"}</Text></Pressable>)}</View>
  </SafeAreaView>;
}
const s = StyleSheet.create({
  safe:{flex:1,backgroundColor:C.bg}, header:{height:68,paddingHorizontal:20,flexDirection:"row",alignItems:"center",justifyContent:"space-between",borderBottomWidth:1,borderColor:"#10202E"}, brand:{color:C.text,fontSize:19,fontWeight:"900",letterSpacing:2},brandAccent:{color:C.cyan},brandSub:{color:C.muted,fontSize:8,letterSpacing:2,marginTop:3},avatar:{width:36,height:36,borderRadius:18,borderWidth:1,borderColor:C.cyan,alignItems:"center",justifyContent:"center",backgroundColor:C.panel2},avatarText:{color:C.cyan,fontWeight:"800"},content:{padding:18,paddingBottom:28},hero:{backgroundColor:C.panel,borderWidth:1,borderColor:C.line,borderRadius:24,padding:22,overflow:"hidden",marginBottom:26},heroGlow:{position:"absolute",width:180,height:180,borderRadius:90,backgroundColor:"#123B50",opacity:.45,right:-75,top:-90},eyebrow:{color:C.cyan,fontSize:9,fontWeight:"800",letterSpacing:2},heroTitle:{color:C.text,fontSize:36,fontWeight:"900",lineHeight:40,marginTop:16,letterSpacing:-1},heroSub:{color:C.muted,fontSize:13,lineHeight:20,marginTop:12,maxWidth:260},statusRow:{flexDirection:"row",alignItems:"center",marginTop:24},dot:{width:7,height:7,borderRadius:4,backgroundColor:C.green,marginRight:8},statusText:{color:C.green,fontSize:9,fontWeight:"800",letterSpacing:1.5},version:{color:C.muted,fontSize:9,marginLeft:"auto",letterSpacing:1},sectionHead:{flexDirection:"row",justifyContent:"space-between",alignItems:"center",marginBottom:12},sectionTitle:{color:C.text,fontSize:11,fontWeight:"900",letterSpacing:1.4},sectionCount:{color:C.muted,fontSize:9,letterSpacing:1},search:{height:46,backgroundColor:C.panel,borderWidth:1,borderColor:C.line,borderRadius:13,paddingHorizontal:14,color:C.text,marginBottom:14,fontSize:13},grid:{flexDirection:"row",flexWrap:"wrap",justifyContent:"space-between"},module:{width:"48.2%",minHeight:152,backgroundColor:C.panel,borderWidth:1,borderColor:C.line,borderRadius:18,padding:14,marginBottom:12},moduleTop:{flexDirection:"row",alignItems:"center",justifyContent:"space-between"},moduleIcon:{fontSize:22,color:C.cyan},tag:{fontSize:7,color:C.muted,letterSpacing:1,fontWeight:"800"},moduleTitle:{color:C.text,fontSize:17,fontWeight:"800",marginTop:16},moduleSub:{color:C.muted,fontSize:10,lineHeight:15,marginTop:5,minHeight:30},moduleBottom:{flexDirection:"row",justifyContent:"space-between",alignItems:"center",marginTop:12},open:{color:C.cyan,fontSize:8,fontWeight:"900",letterSpacing:1.2},arrow:{color:C.cyan,fontSize:16},note:{flexDirection:"row",backgroundColor:"#0C1C29",borderRadius:16,borderWidth:1,borderColor:"#17374A",padding:15,marginTop:8},noteIcon:{color:C.cyan,fontSize:20,marginRight:12},noteTitle:{color:C.text,fontSize:12,fontWeight:"800"},noteText:{color:C.muted,fontSize:10,lineHeight:16,marginTop:4},nav:{height:66,borderTopWidth:1,borderColor:"#10202E",backgroundColor:"#070D15",flexDirection:"row",alignItems:"center",justifyContent:"space-around",paddingHorizontal:3},navItem:{alignItems:"center",justifyContent:"center",flex:1},navIcon:{fontSize:18,color:C.muted},navActive:{color:C.cyan},navLabel:{fontSize:8,color:C.muted,marginTop:4},navLabelActive:{color:C.cyan,fontWeight:"800"},modulePage:{paddingTop:8},back:{color:C.cyan,fontSize:10,fontWeight:"900",letterSpacing:1.2,marginBottom:34},pageEyebrow:{color:C.cyan,fontSize:9,fontWeight:"900",letterSpacing:2},pageTitle:{color:C.text,fontSize:34,fontWeight:"900",marginTop:8},pageSub:{color:C.muted,fontSize:13,marginTop:8},coming:{backgroundColor:C.panel,borderWidth:1,borderColor:C.line,borderRadius:22,padding:22,marginTop:28,alignItems:"flex-start"},comingIcon:{color:C.cyan,fontSize:32},comingTitle:{color:C.text,fontSize:18,fontWeight:"800",marginTop:18},comingText:{color:C.muted,fontSize:12,lineHeight:19,marginTop:8},progressTrack:{height:4,backgroundColor:C.line,borderRadius:4,width:"100%",marginTop:22,overflow:"hidden"},progressFill:{height:4,width:"38%",backgroundColor:C.cyan,borderRadius:4},progressLabel:{color:C.cyan,fontSize:8,fontWeight:"900",letterSpacing:1.2,marginTop:10},chatBox:{marginTop:22,backgroundColor:C.panel,borderRadius:18,padding:16,borderWidth:1,borderColor:C.line},chatHint:{color:C.muted,fontSize:11,lineHeight:18,marginTop:10},action:{backgroundColor:C.cyan,borderRadius:12,padding:13,alignItems:"center"},actionText:{color:"#031018",fontSize:10,fontWeight:"900",letterSpacing:1}
});