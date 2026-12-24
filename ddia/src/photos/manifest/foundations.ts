import type { PhotoSpec } from "../types";

export const photos = [
  {
    id: "head-crash",
    file: "File:Head crash.JPG",
    alt: { en: "An opened hard disk, its read head above a platter with faint circular scratches", ja: "開けたハードディスク。読み取りヘッドの下のプラッタに、うすい輪の形の傷がある" },
    caption: {
      en: "A hard disk after a head crash. The read head touched the spinning platter, the disk that holds the data, and scratched rings into it, destroying the data there.",
      ja: "ヘッドクラッシュを起こしたハードディスク。読み取りヘッドが、回転するプラッタ（データを記録する円盤）にふれて輪の形の傷をつけ、そこにあったデータをこわしました。",
    },
  },
  {
    id: "nersc-technician",
    file: "File:Technician with laptop working on server rack at NERSC.jpg",
    alt: { en: "A technician with a laptop works at an open server rack", ja: "ノートパソコンを持った技術者が、開いたサーバーラックで作業している" },
    caption: {
      en: "A technician works on a server rack at NERSC, a supercomputing center in California. People keep large systems running, and people make mistakes.",
      ja: "カリフォルニアのスーパーコンピュータセンターNERSCで、サーバーラックを整備する技術者。大きなシステムを動かしつづけるのは人で、人はまちがえます。",
    },
  },
  {
    id: "ibm-system-360",
    file: "File:IBM System360 Model 30.jpg",
    alt: { en: "An IBM System/360 Model 30 mainframe with its console and cabinets", ja: "IBM System/360 Model 30のメインフレーム。操作盤とキャビネットが並んでいる" },
    caption: {
      en: "An IBM System/360 Model 30 at the Computer History Museum. IBM's IMS database ran on mainframes of this family, the large computers that a whole company shared. IMS stored every record as a tree, much like a JSON document.",
      ja: "コンピュータ歴史博物館にあるIBM System/360 Model 30。IBMのデータベースIMSは、このシリーズのメインフレーム（会社全体で使う大型コンピュータ）で動き、すべてのレコードを木の形で保存しました。JSONのドキュメントによく似ています。",
    },
  },
  {
    id: "apollo-11-launch",
    file: "File:Apollo 11 Launch2.jpg",
    alt: { en: "A Saturn V rocket rising past its launch tower, seen from above, in clouds of exhaust", ja: "上から見た、発射塔の横を上昇するサターンVロケット。まわりに排気の煙が広がっている" },
    caption: {
      en: "Apollo 11 lifts off on July 16, 1969. IMS began as the system that kept track of stock for the Apollo program.",
      ja: "1969年7月16日に打ち上がるアポロ11号。IMSは、アポロ計画の在庫を管理するシステムとして始まりました。",
    },
  },
  {
    id: "facebook-prineville",
    file: "File:Facebook, Highway 126, Prineville - DPLA - fd9c0cae95b43c5864c55d3eef1bf5a6.jpg",
    alt: { en: "A long, low data center building beside a highway in open country", ja: "広い土地の道路ぞいに建つ、細長く低いデータセンターの建物" },
    caption: {
      en: "A Facebook data center near Prineville, Oregon. TAO runs on thousands of machines spread over data centers like this one.",
      ja: "オレゴン州プラインビル近くにあるFacebookのデータセンター。TAOは、こうしたデータセンターに散らばる何千台ものマシンで動いています。",
    },
  },
  {
    id: "card-catalog",
    file: "File:2006 228450201 card catalog.jpg",
    alt: { en: "A man pulls out one drawer of a library card catalog. Every drawer has a numbered label.", ja: "図書館のカード目録から、男性が引き出しを1つ引き出している。引き出しにはそれぞれ番号つきのラベルがある" },
    caption: {
      en: "A title catalog in a library. Each drawer's label names the range of cards inside it, so a reader goes straight to one drawer. A B-tree page works the same way. It names key ranges and points to the page that holds each one.",
      ja: "図書館の書名目録。引き出しのラベルが中のカードの範囲を示すので、利用者はまっすぐ1つの引き出しへ行けます。B-treeのページも同じで、キーの範囲を示し、それぞれを持つページを指しています。",
    },
  },
  {
    id: "ssd-open",
    file: "File:Samsung SSD 840 120GB MZ-7TD120--4 LID REMOVED.JPG",
    alt: { en: "A solid-state drive with its lid removed, showing the circuit board and memory chips", ja: "ふたを外したSSD。回路基板とメモリチップが見えている" },
    caption: {
      en: "A Samsung 840 solid-state drive with its lid off. Its flash memory chips wear out after a limited number of writes, so write amplification shortens their life.",
      ja: "ふたを外したSamsung 840のSSD。フラッシュメモリのチップは決まった回数書くとすり減るので、書き込み増幅はその寿命を縮めます。",
    },
  },
  {
    id: "google-dalles",
    file: "File:Google Datacenter - The Dalles, Oregon (17832143871).jpg",
    alt: { en: "A long, windowless Google data center building with cooling units on its roof, in front of dry hills", ja: "乾いた丘の手前に建つ、窓のない細長いGoogleのデータセンター。屋根に冷却装置が並んでいる" },
    caption: {
      en: "Google's data center in The Dalles, Oregon. Bigtable was built to spread petabytes of data over thousands of ordinary servers in buildings like these.",
      ja: "オレゴン州ザ・ダルズにあるGoogleのデータセンター。Bigtableは、こうした建物に並ぶ何千台ものふつうのサーバーに、ペタバイト単位のデータを分けて置くために作られました。",
    },
  },
  {
    id: "rosetta-stone",
    file: "File:Rosetta Stone, 196 BC.jpg",
    alt: { en: "The Rosetta Stone in a museum, a dark broken slab whose face is covered in rows of carved writing", ja: "博物館のロゼッタ・ストーン。割れた黒っぽい石の板の表面に、彫られた文字が何行も並んでいる" },
    caption: {
      en: "The Rosetta Stone in the British Museum. It carries one decree from 196 BC in three scripts: hieroglyphic, Demotic and Ancient Greek. Scholars could already read the Greek, and it gave them the key to decode the other two. Champollion announced his reading in 1822.",
      ja: "大英博物館にあるロゼッタ・ストーン。紀元前196年の1つの布告が、ヒエログリフ、デモティック、古代ギリシア文字の3つの書き方で刻まれています。学者はギリシア文字をすでに読めたので、それが残りの2つを解読する鍵になりました。シャンポリオンは1822年に解読を発表しました。",
    },
  },
  {
    id: "ariane-501-fragment",
    file: "File:Ariane 501 Fragment.jpg",
    alt: { en: "A scorched, box-shaped piece of a rocket's structure in a museum case, with a small sign in front of it", ja: "博物館のケースに置かれた、焦げた箱形のロケットの部品。前に小さな札がある" },
    caption: {
      en: "A support strut of the satellite structure, recovered after Ariane 5's first flight, number 501, broke up on June 4, 1996.",
      ja: "1996年6月4日に空中で分解したアリアン5の初飛行（501便）のあとに回収された、衛星を支える構造の支柱。",
    },
  },
] as const satisfies readonly PhotoSpec[];
