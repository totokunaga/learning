import type { Bi } from "../../i18n";

/** What a step does in the chain: starts it, spreads it, reaches people, or repairs it. */
export type StepKind = "cause" | "spread" | "people" | "fix";

export type Step = {
  readonly kind: StepKind;
  readonly icon: string;
  /** Minutes after the first step, when the report gives a time. */
  readonly at: number | null;
  readonly when: Bi;
  readonly title: Bi;
  readonly text: Bi;
};

export type IncidentId = "s3" | "facebook" | "crowdstrike";

export type Incident = {
  readonly id: IncidentId;
  readonly name: Bi;
  readonly date: Bi;
  readonly length: Bi;
  readonly steps: readonly Step[];
  readonly sources: readonly { readonly label: Bi; readonly url: string }[];
};

const S3: Incident = {
  id: "s3",
  name: { en: "Amazon S3", ja: "AmazonのS3" },
  date: { en: "28 February 2017", ja: "2017年2月28日" },
  length: { en: "About 4 hours 17 minutes", ja: "約4時間17分" },
  steps: [
    {
      kind: "cause",
      icon: "⌨️",
      at: 0,
      when: { en: "9:37 AM PST", ja: "午前9時37分（米国太平洋標準時）" },
      title: { en: "A typo in a routine command", ja: "いつもの作業で入力ミス" },
      text: {
        en: "The S3 team was looking into why its billing system had slowed down. An engineer ran a command from the team's playbook to remove a few billing servers. But one input was typed wrong, so the command removed far more servers than intended.",
        ja: "S3のチームは、課金システムが遅くなった原因を調べていました。エンジニアが手順書どおりのコマンドで、課金用のサーバーを数台外そうとしました。ところが入力値の1つを打ちまちがえたため、予定よりずっと多くのサーバーが外れてしまいました。",
      },
    },
    {
      kind: "spread",
      icon: "🗂️",
      at: null,
      when: { en: "Right after", ja: "その直後" },
      title: { en: "Two key parts of S3 lose their servers", ja: "S3の大事な2つのしくみもサーバーを失う" },
      text: {
        en: "The removed servers also ran two other parts of S3. The index records where every stored file is. The placement part picks where each new file goes. With so many servers gone, both needed a full restart.",
        ja: "外れたサーバーは、S3のほかの2つのしくみも支えていました。1つはインデックスで、保存されたすべてのファイルの置き場所を記録しています。もう1つは配置のしくみで、新しいファイルをどこに置くかを決めます。サーバーが大量に減ったため、どちらも完全に再起動するしかなくなりました。",
      },
    },
    {
      kind: "spread",
      icon: "🪣",
      at: null,
      when: { en: "For the next few hours", ja: "それから数時間" },
      title: { en: "S3 stops answering", ja: "S3が応答しなくなる" },
      text: {
        en: "Without the index, S3 in the us-east-1 region could not read, list, store, or delete any file. The restart was slow. AWS had not fully restarted these parts in its larger regions for many years, and S3 had grown a lot since then.",
        ja: "インデックスが動かないと、us-east-1リージョンのS3では、ファイルの読み出しも、一覧の表示も、保存も削除もできません。しかも再起動には長い時間がかかりました。AWSは大きなリージョンで、これらのしくみを何年も完全には再起動していなかったのです。そのあいだに、S3はずっと大きくなっていました。",
      },
    },
    {
      kind: "spread",
      icon: "☁️",
      at: null,
      when: { en: "At the same time", ja: "同じころ" },
      title: { en: "Other AWS services break too", ja: "AWSのほかのサービスも止まる" },
      text: {
        en: "Other AWS services in the region keep their data in S3, so they broke along with it. Customers could not start new EC2 virtual machines, and AWS Lambda and the S3 console had problems too.",
        ja: "このリージョンにあるAWSのほかのサービスも、データをS3に置いています。そのため、S3といっしょに止まりました。EC2では新しい仮想マシンを起動できなくなり、AWS LambdaやS3の管理画面にも不具合が出ました。",
      },
    },
    {
      kind: "people",
      icon: "👥",
      at: null,
      when: { en: "Until early afternoon", ja: "昼過ぎまで" },
      title: { en: "Websites and apps break for their users", ja: "ウェブサイトやアプリが使えなくなる" },
      text: {
        en: "Websites and apps that kept their files in S3 in this region could no longer load or save them. Their users saw broken pages and failed uploads.",
        ja: "このリージョンのS3にファイルを置いていたウェブサイトやアプリは、ファイルを読むことも保存することもできなくなりました。ユーザーは、表示の崩れたページや、失敗するアップロードに出くわしました。",
      },
    },
    {
      kind: "fix",
      icon: "🔧",
      at: 169,
      when: { en: "12:26 PM PST", ja: "午後0時26分" },
      title: { en: "Reading files works again", ja: "ファイルがまた読めるようになる" },
      text: {
        en: "Enough of the index had restarted to answer requests that read, list, or delete files. Storing new files still failed, because storing needs the placement part too.",
        ja: "インデックスの再起動が進み、ファイルの読み出し・一覧・削除のリクエストに応えられるようになりました。新しいファイルの保存には配置のしくみも必要なので、まだできませんでした。",
      },
    },
    {
      kind: "fix",
      icon: "✅",
      at: 257,
      when: { en: "1:54 PM PST", ja: "午後1時54分" },
      title: { en: "S3 is back to normal", ja: "S3が元どおりになる" },
      text: {
        en: "The placement part recovered, so storing files worked again. AWS then changed the tool to remove servers more slowly and to refuse any command that would leave a part with fewer servers than it needs.",
        ja: "配置のしくみも復旧し、ファイルを保存できるようになりました。AWSはその後ツールを改め、サーバーをゆっくりとしか外せないようにしました。しくみに必要な台数を下回るようなコマンドも、受けつけなくなりました。",
      },
    },
  ],
  sources: [
    {
      label: {
        en: "AWS, Summary of the Amazon S3 Service Disruption in the Northern Virginia (US-EAST-1) Region",
        ja: "AWSによる事後報告（英語）",
      },
      url: "https://aws.amazon.com/message/41926/",
    },
  ],
};

const FACEBOOK: Incident = {
  id: "facebook",
  name: { en: "Facebook, Instagram, WhatsApp", ja: "Facebook・Instagram・WhatsApp" },
  date: { en: "4 October 2021", ja: "2021年10月4日" },
  length: { en: "About 6 hours", ja: "約6時間" },
  steps: [
    {
      kind: "cause",
      icon: "⌨️",
      at: 0,
      when: { en: "About 15:40 UTC", ja: "15時40分ごろ（UTC）" },
      title: { en: "A maintenance command cuts the backbone", ja: "保守作業のコマンドでバックボーンが切れる" },
      text: {
        en: "Facebook's backbone network is the set of fiber links that connects its data centers. During routine maintenance, a command meant to measure the backbone's capacity took down every link in it. A tool that checks such commands should have stopped it, but the tool had a bug.",
        ja: "Facebookのバックボーンネットワークとは、データセンター同士をつなぐ光ファイバー回線の集まりです。定期保守の作業中、バックボーンの容量を調べるつもりで出したコマンドが、すべての回線を切ってしまいました。本来なら、こうしたコマンドをチェックするツールが止めるはずでした。しかし、そのツールにはバグがありました。",
      },
    },
    {
      kind: "spread",
      icon: "🏢",
      at: null,
      when: { en: "Right after", ja: "その直後" },
      title: { en: "Data centers are cut off", ja: "データセンターが孤立する" },
      text: {
        en: "Facebook's data centers around the world could no longer reach each other, so Facebook's services stopped.",
        ja: "世界中にあるFacebookのデータセンターが互いに通信できなくなり、サービスが止まりました。",
      },
    },
    {
      kind: "spread",
      icon: "📖",
      at: 18,
      when: { en: "By 15:58 UTC", ja: "15時58分までに" },
      title: { en: "DNS servers withdraw their routes", ja: "DNSサーバーが経路の通知をやめる" },
      text: {
        en: "DNS servers turn a name like facebook.com into a numeric address. BGP is how a network tells the rest of the internet which addresses it can reach. Facebook's DNS servers were built to stop their BGP announcements when they could not reach a data center. Now none of them could reach one, so all of them stopped announcing.",
        ja: "DNSサーバーは、facebook.com のような名前を数字のアドレスに変換します。BGPは、ネットワークが「このアドレスへはこちらを通れば届きます」とインターネットのほかの場所へ知らせるしくみです。FacebookのDNSサーバーは、データセンターと通信できないときにはBGPの通知をやめるように作られていました。このときはどのDNSサーバーも通信できなかったので、一斉に通知をやめてしまいました。",
      },
    },
    {
      kind: "people",
      icon: "🌐",
      at: null,
      when: { en: "Throughout the outage", ja: "障害のあいだずっと" },
      title: { en: "The internet cannot find Facebook", ja: "インターネットからFacebookが見つからない" },
      text: {
        en: "Nobody could look up facebook.com, instagram.com, or whatsapp.com. On an average day that September, 2.81 billion people used at least one of Facebook's apps. Phones kept retrying, and Cloudflare's DNS servers handled 30 times more requests than usual.",
        ja: "facebook.com、instagram.com、whatsapp.com のアドレスを、だれも調べられなくなりました。その年の9月には、1日平均28.1億人がFacebookのアプリを少なくとも1つ使っていました。スマートフォンがくり返しやり直したため、CloudflareのDNSサーバーにはふだんの30倍のリクエストが届きました。",
      },
    },
    {
      kind: "people",
      icon: "🔑",
      at: null,
      when: { en: "Throughout the outage", ja: "障害のあいだずっと" },
      title: { en: "Engineers are locked out of their tools", ja: "エンジニアも社内の道具を使えない" },
      text: {
        en: "Facebook's own tools for finding and fixing problems ran on the same network, so they broke too. Engineers went to the data centers in person. The buildings and routers are designed to be hard to get into and hard to change, so this took extra time.",
        ja: "問題を調べて直すための社内の道具も同じネットワークの上で動いていたので、いっしょに使えなくなりました。そこでエンジニアがデータセンターまで出向きました。ところが、建物は簡単には入れないように、ルーターは簡単には設定を変えられないように作られています。そのため、さらに時間がかかりました。",
      },
    },
    {
      kind: "fix",
      icon: "🛣️",
      at: 320,
      when: { en: "About 21:00 UTC", ja: "21時ごろ" },
      title: { en: "The backbone comes back", ja: "バックボーンが復旧する" },
      text: {
        en: "Engineers got the backbone working again. Cloudflare saw Facebook's network announce its routes again.",
        ja: "エンジニアがバックボーンを復旧させました。Facebookのネットワークが再び経路を通知し始めたことを、Cloudflareも確認しています。",
      },
    },
    {
      kind: "fix",
      icon: "✅",
      at: 340,
      when: { en: "About 21:20 UTC", ja: "21時20分ごろ" },
      title: { en: "Turning services back on, a few at a time", ja: "サービスを少しずつ再開" },
      text: {
        en: "facebook.com could be found again. Facebook turned its services on in steps. Its data centers were using tens of megawatts less power than usual, and a sudden jump back could have put its electrical systems at risk. Facebook practices big failures in drills it calls storms, but it had never practiced losing the whole backbone.",
        ja: "facebook.com がまた見つかるようになりました。Facebookはサービスを段階的に再開しました。データセンターの電力使用量がふだんより数十メガワットも下がっていて、一気に元にもどすと電気設備を危険にさらすおそれがあったからです。Facebookは「ストーム」と呼ぶ訓練で大きな障害を練習していました。しかし、バックボーンが丸ごと使えなくなる場合は、練習したことがありませんでした。",
      },
    },
  ],
  sources: [
    {
      label: { en: "Facebook Engineering, More details about the October 4 outage", ja: "Facebookエンジニアリングによる報告（英語）" },
      url: "https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/",
    },
    {
      label: { en: "Cloudflare, Understanding how Facebook disappeared from the Internet", ja: "Cloudflareによる解説（英語）" },
      url: "https://blog.cloudflare.com/october-2021-facebook-outage/",
    },
  ],
};

const CROWDSTRIKE: Incident = {
  id: "crowdstrike",
  name: { en: "CrowdStrike update", ja: "CrowdStrikeの更新" },
  date: { en: "19 July 2024", ja: "2024年7月19日" },
  length: { en: "Bad file out for 78 minutes, repairs for days", ja: "問題のファイルの配信は78分、復旧には数日" },
  steps: [
    {
      kind: "cause",
      icon: "📄",
      at: 0,
      when: { en: "04:09 UTC", ja: "4時9分（UTC）" },
      title: { en: "A bad content file goes out", ja: "不具合のある設定ファイルが配られる" },
      text: {
        en: "CrowdStrike sells Falcon, security software that watches computers for attacks. It sent Falcon a content update called Channel File 291, with new rules. The rules asked for a 21st input value, but Falcon's code supplies only 20. A checker that tests these files had a bug and let the file through.",
        ja: "CrowdStrikeは、コンピュータを攻撃から守るセキュリティソフトFalconを販売しています。この日CrowdStrikeは、新しいルールを入れた更新ファイル「Channel File 291」をFalconに配りました。ルールは21番目の入力値を使おうとしましたが、Falconのプログラムが渡す入力値は20個しかありません。こうしたファイルを検査するツールにもバグがあり、このまちがいを見逃してしまいました。",
      },
    },
    {
      kind: "spread",
      icon: "📡",
      at: null,
      when: { en: "Within minutes", ja: "数分のうちに" },
      title: { en: "It reaches every computer at once", ja: "すべてのコンピュータに一斉に届く" },
      text: {
        en: "Every Windows computer running Falcon version 7.11 or later that was online in the next 78 minutes downloaded the file. CrowdStrike's root cause analysis later said that updates like this one should go out in stages, to a small group first. Mac and Linux computers do not use this file and were fine.",
        ja: "Falconのバージョン7.11以降を入れたWindowsコンピュータで、その後78分のあいだにネットにつながっていたものは、すべてこのファイルをダウンロードしました。CrowdStrikeは後の根本原因分析で、こうした更新はまず少数のコンピュータに配り、段階的に広げるべきだとしています。MacとLinuxはこのファイルを使わないので、無事でした。",
      },
    },
    {
      kind: "spread",
      icon: "💥",
      at: null,
      when: { en: "Within minutes", ja: "数分のうちに" },
      title: { en: "Blue screens", ja: "次々とブルースクリーンに" },
      text: {
        en: "Part of Falcon runs inside the kernel, the core of Windows. When that part tried to read the 21st value, it read past the end of its data. Windows can contain a crash in an app, but not a crash in the kernel, so Windows stopped with a blue screen. Many computers crashed again every time they restarted.",
        ja: "Falconの一部は、Windowsの中心部であるカーネルの中で動いています。この部分が21番目の値を読もうとして、データの終わりを越えた場所まで読んでしまいました。アプリが異常終了してもWindowsは動き続けられますが、カーネルの中の異常はそうはいきません。そのためWindowsはブルースクリーンを出して止まりました。しかも多くのコンピュータは、再起動するたびにまた止まりました。",
      },
    },
    {
      kind: "fix",
      icon: "↩️",
      at: 78,
      when: { en: "05:27 UTC", ja: "5時27分" },
      title: { en: "The file is pulled", ja: "ファイルを取り下げる" },
      text: {
        en: "CrowdStrike replaced the bad file with a fixed one. Computers that had not crashed yet were safe. Computers that kept crashing while starting up had little time to download the fix. Some recovered only after many restarts.",
        ja: "CrowdStrikeは、問題のファイルを修正版に差しかえました。まだ止まっていなかったコンピュータは、これで助かりました。しかし、起動するたびに途中で止まってしまうコンピュータには、修正版をダウンロードする時間がほとんどありません。何度も再起動して、ようやく直ったものもありました。",
      },
    },
    {
      kind: "people",
      icon: "✈️",
      at: null,
      when: { en: "That day and the next", ja: "その日と翌日" },
      title: { en: "Airports, banks, and shops stop working", ja: "空港も銀行もお店も止まる" },
      text: {
        en: "Microsoft estimated that 8.5 million Windows computers were hit, less than 1% of all Windows computers. But many of them ran important services. Check-in screens, bank branches, and supermarket checkouts stopped. Delta Air Lines alone canceled about 7,000 flights over five days.",
        ja: "Microsoftの推計では、影響を受けたWindowsコンピュータは850万台で、Windows全体の1%にも届きません。しかし、その多くが大事なサービスを支えていました。空港のチェックイン画面、銀行の窓口、スーパーのレジが止まりました。デルタ航空だけでも、5日間で約7,000便が欠航しました。",
      },
    },
    {
      kind: "fix",
      icon: "🧑‍🔧",
      at: null,
      when: { en: "For days", ja: "数日間" },
      title: { en: "Fixing computers one at a time", ja: "1台ずつ手で直す" },
      text: {
        en: "Many computers had to be fixed by a person standing in front of them. That person started Windows in safe mode, deleted the bad file, and restarted the computer. Computers with encrypted disks could first ask for a 48-digit recovery key.",
        ja: "多くのコンピュータは、人が1台ずつその前に立って直すしかありませんでした。Windowsをセーフモードで起動し、問題のファイルを消してから再起動します。ディスクを暗号化したコンピュータでは、その前に48桁の回復キーの入力を求められることもありました。",
      },
    },
    {
      kind: "fix",
      icon: "✅",
      at: 15591,
      when: { en: "29 July, 5 PM PT", ja: "7月29日午後5時（米国太平洋時間）" },
      title: { en: "About 99% back", ja: "約99%が復旧" },
      text: {
        en: "CrowdStrike reported that about 99% of the Windows computers running Falcon were back online, compared with the number before the update. It promised to send future updates to small groups first.",
        ja: "CrowdStrikeは、Falconを入れたWindowsコンピュータの約99%が、更新前と同じようにオンラインにもどったと報告しました。そして今後の更新は、まず少数のコンピュータに配ると約束しました。",
      },
    },
  ],
  sources: [
    {
      label: { en: "CrowdStrike, Preliminary Post Incident Review", ja: "CrowdStrikeによる事後検証の速報（英語）" },
      url: "https://www.crowdstrike.com/blog/falcon-content-update-preliminary-post-incident-report/",
    },
    {
      label: { en: "CrowdStrike, External Technical Root Cause Analysis, Channel File 291", ja: "CrowdStrikeによる原因分析（英語）" },
      url: "https://www.crowdstrike.com/wp-content/uploads/2024/08/Channel-File-291-Incident-Root-Cause-Analysis-08.06.2024.pdf",
    },
    {
      label: { en: "Microsoft, Helping our customers through the CrowdStrike outage", ja: "Microsoftによる発表（英語）" },
      url: "https://blogs.microsoft.com/blog/2024/07/20/helping-our-customers-through-the-crowdstrike-outage/",
    },
    {
      label: { en: "Microsoft, KB5042421 recovery steps", ja: "Microsoftによる復旧手順（英語）" },
      url: "https://support.microsoft.com/en-us/topic/b1c700e0-7317-4e95-aeee-5d67dd35b92f",
    },
    {
      label: { en: "Delta Air Lines, Form 8-K, 8 August 2024", ja: "デルタ航空の開示書類（英語）" },
      url: "https://www.sec.gov/Archives/edgar/data/27904/000168316824005369/delta_8k.htm",
    },
  ],
};

export const INCIDENTS: readonly Incident[] = [S3, FACEBOOK, CROWDSTRIKE];
