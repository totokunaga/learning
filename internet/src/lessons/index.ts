import type { Lesson } from "./types";
import EnterLesson from "./Enter";
import CacheLesson from "./Cache";
import DnsLesson from "./Dns";
import PacketsLesson from "./Packets";
import WifiLesson from "./Wifi";
import CablesLesson from "./Cables";
import RoutingLesson from "./Routing";
import ConnectionLesson from "./Connection";
import HttpLesson from "./Http";
import RenderLesson from "./Render";
import PixelsLesson from "./Pixels";

export const lessons: readonly Lesson[] = [
  {
    id: "enter",
    title: { en: "Type a URL, press Enter", ja: "URLを入力してエンター" },
    tagline: { en: "Your finger becomes a request the browser can read", ja: "指先の操作が、ブラウザの読めるリクエストになる" },
    icon: "⌨️",
    where: ["phone"],
    Body: EnterLesson,
    quiz: {
      question: {
        en: "In https://www.example.com/hello.html, which part names the computer the phone must reach?",
        ja: "https://www.example.com/hello.html のうち、スマホが通信する相手のコンピューターを表すのはどの部分でしょう？",
      },
      choices: [
        { en: "The https part", ja: "https の部分" },
        { en: "The www.example.com part", ja: "www.example.com の部分" },
        { en: "The /hello.html part", ja: "/hello.html の部分" },
        { en: "The .html part", ja: ".html の部分" },
      ],
      answer: 1,
      explanation: {
        en: "www.example.com is the host name. https says how to talk to the host, and /hello.html says which file to ask the host for.",
        ja: "www.example.com がホスト名です。https は相手との通信のしかたを、/hello.html は相手にどのファイルをたのむかを表します。",
      },
    },
  },
  {
    id: "cache",
    title: { en: "Check the phone first", ja: "まずスマホの中を探す" },
    tagline: { en: "The fastest request is the one that never leaves the phone", ja: "いちばん速いのは、スマホの外に出ないリクエスト" },
    icon: "🗃️",
    where: ["phone"],
    Body: CacheLesson,
    quiz: {
      question: {
        en: "The browser saved a copy of a page 10 minutes ago. The server said Cache-Control: max-age=3600. What does the browser do now?",
        ja: "ブラウザは10分前にページのコピーを保存しました。そのときサーバーは Cache-Control: max-age=3600 を付けていました。ブラウザはいまどうするでしょう？",
      },
      choices: [
        { en: "Shows the saved copy without using the network", ja: "ネットワークを使わずに、保存したコピーを表示する" },
        { en: "Downloads the page again, because copies are never trusted", ja: "コピーは信用しないので、もう一度ダウンロードする" },
        { en: "Deletes the copy and shows an error", ja: "コピーを消してエラーを表示する" },
        { en: "Asks DNS whether the copy is still good", ja: "コピーがまだ使えるかをDNSにたずねる" },
      ],
      answer: 0,
      explanation: {
        en: "max-age=3600 means the copy stays fresh for 3,600 seconds, which is one hour. A copy that is 10 minutes old is still fresh, so the browser uses it right away.",
        ja: "max-age=3600 は、コピーを3,600秒、つまり1時間は有効として使ってよいという意味です。保存から10分しかたっていないので、ブラウザはネットワークを使わずに、そのコピーをすぐ表示します。",
      },
    },
  },
  {
    id: "dns",
    title: { en: "Look up the address: DNS", ja: "住所を調べる：DNS" },
    tagline: { en: "Turning www.example.com into an address the network can use", ja: "www.example.com を、ネットワークが使える数字に変える" },
    icon: "📖",
    where: ["dns"],
    Body: DnsLesson,
    quiz: {
      question: {
        en: "The phone has no saved answer for www.example.com. Which server does it usually send its DNS question to?",
        ja: "スマホには www.example.com の答えが保存されていません。スマホはふつう、DNSの質問をどのサーバーに送るでしょう？",
      },
      choices: [
        { en: "A root server", ja: "ルートサーバー" },
        { en: "A recursive resolver, such as one run by the internet provider", ja: "フルサービスリゾルバー（プロバイダなどが運用するもの）" },
        { en: "The web server at www.example.com", ja: "www.example.com のウェブサーバー" },
        { en: "The .com server", ja: ".com のサーバー" },
      ],
      answer: 1,
      explanation: {
        en: "The phone asks only the recursive resolver. The resolver then asks a root server, a .com server, and the server that holds example.com's records, in that order. It sends the final answer back to the phone.",
        ja: "スマホが質問する相手は、フルサービスリゾルバーだけです。リゾルバーがルートサーバー、.com のサーバー、example.com のレコードをもつサーバーの順にたずねて回り、最後の答えをスマホに返します。",
      },
    },
  },
  {
    id: "packets",
    title: { en: "Wrap it in packets", ja: "パケットに包む" },
    tagline: { en: "Every message travels in small labeled envelopes", ja: "メッセージは、宛名のついた小さな封筒に入って運ばれる" },
    icon: "📦",
    where: ["phone"],
    Body: PacketsLesson,
    quiz: {
      question: {
        en: "Which header holds the IP address of the computer a packet is going to?",
        ja: "パケットの行き先のコンピューターのIPアドレスは、どのヘッダーに書かれているでしょう？",
      },
      choices: [
        { en: "The TCP header", ja: "TCPヘッダー" },
        { en: "The IP header", ja: "IPヘッダー" },
        { en: "The HTTP request", ja: "HTTPリクエスト" },
        { en: "The Wi-Fi header", ja: "Wi-Fiのヘッダー" },
      ],
      answer: 1,
      explanation: {
        en: "The IP header holds the source and destination IP addresses. The TCP header holds port numbers. The Wi-Fi header holds hardware addresses, which only get the packet as far as the router.",
        ja: "IPヘッダーには、送信元と宛先のIPアドレスが書かれています。TCPヘッダーにあるのはポート番号です。Wi-Fiのヘッダーにあるハードウェアアドレスは、パケットをルーターまで届けるためだけのものです。",
      },
    },
  },
  {
    id: "wifi",
    title: { en: "Through the air: Wi-Fi", ja: "空中を飛ぶ：Wi-Fi" },
    tagline: { en: "Bits ride on radio waves from the phone to the router", ja: "ビットが電波に乗って、スマホからルーターへ" },
    icon: "📶",
    where: ["radio", "router"],
    Body: WifiLesson,
    quiz: {
      question: {
        en: "Why does Wi-Fi get slower as you walk away from the router?",
        ja: "ルーターから離れると、Wi-Fiが遅くなるのはなぜでしょう？",
      },
      choices: [
        {
          en: "The signal gets weaker compared with the noise, so the radios switch to a simpler code that carries fewer bits per symbol",
          ja: "雑音にくらべて信号が弱くなり、1回の変化で運ぶビットが少ない単純な方式に切りかわるから",
        },
        { en: "Radio waves move more slowly far from the router", ja: "電波はルーターから遠いほどゆっくり進むから" },
        { en: "The router forgets the phone's address", ja: "ルーターがスマホのアドレスを忘れるから" },
        { en: "Packets get larger with distance", ja: "距離が長いほどパケットが大きくなるから" },
      ],
      answer: 0,
      explanation: {
        en: "Radio waves always travel at about the speed of light. Far away, the signal is weak, so the radios pick a code with fewer, more widely spaced patterns that noise cannot blur together. Each symbol then carries fewer bits.",
        ja: "電波は、どこでもほぼ光の速さで進みます。遠くでは信号が弱くなるので、無線機はパターンの数が少なく、間隔の広い方式に切りかえます。こうすると雑音があってもパターンを見分けられますが、1回の変化で運べるビットは減ります。",
      },
    },
  },
  {
    id: "cables",
    title: { en: "Through glass: fiber", ja: "ガラスの中を通る：光ファイバー" },
    tagline: { en: "Pulses of light carry the bits across cities and oceans", ja: "光の点滅が、街や海をこえてビットを運ぶ" },
    icon: "💡",
    where: ["fiber", "isp"],
    Body: CablesLesson,
    quiz: {
      question: {
        en: "Light in glass fiber travels about 200,000 km per second. About how long does it take to cross 10,000 km of fiber?",
        ja: "光ファイバーの中の光は、1秒に約20万km進みます。光が10,000kmの光ファイバーを通りぬけるのに、どれくらいかかるでしょう？",
      },
      choices: [
        { en: "0.05 ms", ja: "0.05ms" },
        { en: "50 ms", ja: "50ms" },
        { en: "0.5 s", ja: "0.5秒" },
        { en: "5 s", ja: "5秒" },
      ],
      answer: 1,
      explanation: {
        en: "10,000 ÷ 200,000 = 0.05 seconds, which is 50 ms. A round trip doubles that to 100 ms before any router or server adds its own delay.",
        ja: "10,000 ÷ 200,000 = 0.05秒、つまり50msです。往復すると、ルーターやサーバーの待ち時間を足す前から、もう100msかかります。",
      },
    },
  },
  {
    id: "routing",
    title: { en: "Hop by hop: routing", ja: "ルーターからルーターへ" },
    tagline: { en: "No router knows the whole way, only the next step", ja: "道のりをすべて知るルーターはない。知っているのは次の一歩だけ" },
    icon: "🌐",
    where: ["isp", "backbone"],
    Body: RoutingLesson,
    quiz: {
      question: {
        en: "What does a router do with an IPv4 packet's TTL field when it forwards the packet?",
        ja: "ルーターはIPv4パケットを転送するとき、TTLの値をどうするでしょう？",
      },
      choices: [
        { en: "Subtracts 1, and drops the packet if the result is 0", ja: "1を引き、0になったらパケットを捨てる" },
        { en: "Adds 1, to count the hops", ja: "通った数を数えるために1を足す" },
        { en: "Resets it to 64", ja: "64にもどす" },
        { en: "Leaves it alone", ja: "何もしない" },
      ],
      answer: 0,
      explanation: {
        en: "Each router subtracts 1 from the TTL. A packet caught in a loop reaches 0 and gets dropped instead of circling forever. IPv6 does the same with its Hop Limit field.",
        ja: "ルーターはTTLから1を引きます。ぐるぐる回るパケットはやがて0になって捨てられるので、永遠に回り続けることはありません。IPv6では、Hop Limit というフィールドが同じ役目をします。",
      },
    },
  },
  {
    id: "connection",
    title: { en: "Shake hands: TCP and TLS", ja: "あいさつする：TCPとTLS" },
    tagline: { en: "A reliable, private line built from unreliable packets", ja: "届くとは限らないパケットで、確実で秘密の通り道をつくる" },
    icon: "🤝",
    where: ["phone", "server"],
    Body: ConnectionLesson,
    quiz: {
      question: {
        en: "One TCP segment is lost on the way to the server. What happens?",
        ja: "サーバーへ向かうTCPセグメントが1つ、途中で失われました。どうなるでしょう？",
      },
      choices: [
        { en: "The sender gets no acknowledgment for it and sends it again", ja: "送った側は受け取りの返事（ACK）が来ないので、もう一度送る" },
        { en: "The page shows a gap where that data should be", ja: "そのデータの部分だけ、ページに穴があく" },
        { en: "The last router rebuilds the missing data", ja: "最後のルーターが失われたデータをつくり直す" },
        { en: "Nothing, because packets are never lost", ja: "パケットは失われないので、何も起きない" },
      ],
      answer: 0,
      explanation: {
        en: "The receiver acknowledges the bytes it got. When an acknowledgment does not come back, the sender sends the missing bytes again, and the receiver puts everything back in order.",
        ja: "受け取った側は、どこまで受け取ったかを返事します。返事が来なければ、送った側は足りない部分をもう一度送り、受け取った側は全部を正しい順番に並べ直します。",
      },
    },
  },
  {
    id: "http",
    title: { en: "Ask and answer: HTTP", ja: "たずねて答える：HTTP" },
    tagline: { en: "The server reads the request and sends the page back", ja: "サーバーがリクエストを読み、ページを送り返す" },
    icon: "🗄️",
    where: ["server"],
    Body: HttpLesson,
    quiz: {
      question: {
        en: "The response starts with HTTP/1.1 404 Not Found. What does that tell you?",
        ja: "レスポンスが HTTP/1.1 404 Not Found で始まりました。何がわかるでしょう？",
      },
      choices: [
        { en: "The server answered, but it has nothing at that path", ja: "サーバーは答えたが、そのパスには何もない" },
        { en: "DNS could not find the server", ja: "DNSがサーバーを見つけられなかった" },
        { en: "The Wi-Fi is off", ja: "Wi-Fiが切れている" },
        { en: "The page loaded fine", ja: "ページは問題なく読みこまれた" },
      ],
      answer: 0,
      explanation: {
        en: "Any status code means the request reached a server and the server replied. 404 means the server found nothing at the path you asked for. A DNS or Wi-Fi failure would stop the request before any server could answer.",
        ja: "ステータスコードが返ってきたなら、リクエストはサーバーに届き、サーバーが返事をしています。404は、たのんだパスに何もなかったという意味です。DNSやWi-Fiの問題なら、サーバーが答える前にリクエストが止まります。",
      },
    },
  },
  {
    id: "render",
    title: { en: "Bytes become a page", ja: "バイトがページになる" },
    tagline: { en: "From a stream of numbers to text, a tree, and boxes", ja: "数字の列から、文字へ、木へ、箱へ" },
    icon: "🧱",
    where: ["phone"],
    Body: RenderLesson,
    quiz: {
      question: {
        en: "The browser receives the two bytes 0x48 0x69 and decodes them as UTF-8. What text is that?",
        ja: "ブラウザが 0x48 0x69 という2バイトを受け取り、UTF-8として読みました。どんな文字になるでしょう？",
      },
      choices: [
        { en: "Hi", ja: "Hi" },
        { en: "4869", ja: "4869" },
        { en: "HI", ja: "HI" },
        { en: "One Japanese character", ja: "日本語の文字1つ" },
      ],
      answer: 0,
      explanation: {
        en: "0x48 is 72, the code for H, and 0x69 is 105, the code for lowercase i. Bytes under 0x80 are one character each in UTF-8. A Japanese character takes three bytes, each 0x80 or above.",
        ja: "0x48 は10進数で72、H を表す番号です。0x69 は105で、小文字の i を表します。UTF-8では、0x80より小さいバイトは1バイトで1文字になります。日本語の文字は、0x80以上のバイト3つで1文字です。",
      },
    },
  },
  {
    id: "pixels",
    title: { en: "Light up the screen", ja: "画面を光らせる" },
    tagline: { en: "Millions of tiny red, green, and blue lights draw the page", ja: "何百万もの小さな赤・緑・青の光がページを描く" },
    icon: "✨",
    where: ["phone"],
    Body: PixelsLesson,
    quiz: {
      question: {
        en: "One pixel on a phone's OLED screen shows white. What are its three subpixels doing?",
        ja: "スマホの有機EL画面で、1つの画素が白を表示しています。3つのサブピクセルはどうなっているでしょう？",
      },
      choices: [
        { en: "Red, green, and blue all glow brightly", ja: "赤・緑・青がすべて明るく光っている" },
        { en: "A fourth, white subpixel turns on", ja: "4つ目の白いサブピクセルが光っている" },
        { en: "All three are off", ja: "3つとも消えている" },
        { en: "Only the blue one glows", ja: "青だけが光っている" },
      ],
      answer: 0,
      explanation: {
        en: "Your eye mixes red, green, and blue lights that are too small to tell apart. All three at full brightness look white. All three off look black, and an OLED pixel that is off gives no light at all.",
        ja: "目は、小さすぎて見分けられない赤・緑・青の光をまぜて見ます。3つとも最大の明るさなら白に、3つとも消えていれば黒に見えます。有機ELの画素は、消えているときはまったく光を出しません。",
      },
    },
  },
];
