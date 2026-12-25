import type { Lesson } from "../types";
import ReliabilityLesson from "./Reliability";
import DataModelsLesson from "./DataModels";
import StorageLesson from "./Storage";
import EncodingLesson from "./Encoding";
import ReplicationLesson from "./Replication";
import PartitioningLesson from "./Partitioning";
import TransactionsLesson from "./Transactions";
import FaultsLesson from "./Faults";
import ConsensusLesson from "./Consensus";
import BatchLesson from "./Batch";
import StreamsLesson from "./Streams";
import FutureLesson from "./Future";
import { interview as reliabilityInterview } from "./reliability/interview";
import { interview as dataModelsInterview } from "./data-models/interview";
import { interview as storageInterview } from "./storage/interview";
import { interview as encodingInterview } from "./encoding/interview";
import { interview as replicationInterview } from "./replication/interview";
import { interview as partitioningInterview } from "./partitioning/interview";
import { interview as transactionsInterview } from "./transactions/interview";
import { interview as faultsInterview } from "./faults/interview";
import { interview as consensusInterview } from "./consensus/interview";
import { interview as batchInterview } from "./batch/interview";
import { interview as streamsInterview } from "./streams/interview";
import { interview as futureInterview } from "./future/interview";

/** One lesson per chapter of "Designing Data-Intensive Applications" (Kleppmann, 2017), in the book's order. */
export const lessons: readonly Lesson[] = [
  {
    id: "reliability",
    title: { en: "Reliable, scalable, maintainable", ja: "信頼性・スケーラビリティ・保守性" },
    tagline: { en: "What makes a data system good, and how to put numbers on it", ja: "よいデータシステムとは何か、それを数字で測るには" },
    icon: "🛡️",
    Body: ReliabilityLesson,
    interview: reliabilityInterview,
  },
  {
    id: "data-models",
    title: { en: "Data models and query languages", ja: "データモデルとクエリ言語" },
    tagline: { en: "Tables, documents and graphs, and the questions each answers well", ja: "表、ドキュメント、グラフ。それぞれが得意な問い" },
    icon: "🧩",
    Body: DataModelsLesson,
    interview: dataModelsInterview,
  },
  {
    id: "storage",
    title: { en: "Storage and retrieval", ja: "ストレージと検索" },
    tagline: { en: "How a database lays out bytes so it can find them again", ja: "データベースは、あとで見つけられるようにバイトをどう並べるのか" },
    icon: "🗄️",
    Body: StorageLesson,
    interview: storageInterview,
  },
  {
    id: "encoding",
    title: { en: "Encoding and evolution", ja: "エンコーディングと進化" },
    tagline: { en: "Turning data into bytes, and changing the format without breaking anyone", ja: "データをバイトに変え、だれも困らせずに形式を変える" },
    icon: "🔤",
    Body: EncodingLesson,
    interview: encodingInterview,
  },
  {
    id: "replication",
    title: { en: "Replication", ja: "レプリケーション" },
    tagline: { en: "Keeping copies of the same data on several machines", ja: "同じデータのコピーを何台ものマシンに置く" },
    icon: "🪞",
    Body: ReplicationLesson,
    interview: replicationInterview,
  },
  {
    id: "partitioning",
    title: { en: "Partitioning", ja: "パーティショニング" },
    tagline: { en: "Splitting data that is too big for one machine", ja: "1台に入りきらないデータを分ける" },
    icon: "🍰",
    Body: PartitioningLesson,
    interview: partitioningInterview,
  },
  {
    id: "transactions",
    title: { en: "Transactions", ja: "トランザクション" },
    tagline: { en: "Grouping writes so they all happen or none do", ja: "書き込みをまとめて、全部起きるか、何も起きないかにする" },
    icon: "🔒",
    Body: TransactionsLesson,
    interview: transactionsInterview,
  },
  {
    id: "faults",
    title: { en: "The trouble with distributed systems", ja: "分散システムの難しさ" },
    tagline: { en: "Lost messages, paused processes and clocks that disagree", ja: "消えるメッセージ、止まるプロセス、食いちがう時計" },
    icon: "⚡",
    Body: FaultsLesson,
    interview: faultsInterview,
  },
  {
    id: "consensus",
    title: { en: "Consistency and consensus", ja: "一貫性と合意" },
    tagline: { en: "Getting machines to agree on one answer", ja: "マシンどうしを1つの答えで合意させる" },
    icon: "🤝",
    Body: ConsensusLesson,
    interview: consensusInterview,
  },
  {
    id: "batch",
    title: { en: "Batch processing", ja: "バッチ処理" },
    tagline: { en: "Crunching a large, fixed pile of data in one big job", ja: "大きな決まった量のデータを、1つの大きな仕事で処理する" },
    icon: "🏭",
    Body: BatchLesson,
    interview: batchInterview,
  },
  {
    id: "streams",
    title: { en: "Stream processing", ja: "ストリーム処理" },
    tagline: { en: "Handling events the moment they happen, forever", ja: "起きたその瞬間にイベントを処理し、それを止めずに続ける" },
    icon: "🌊",
    Body: StreamsLesson,
    interview: streamsInterview,
  },
  {
    id: "future",
    title: { en: "The future of data systems", ja: "データシステムのこれから" },
    tagline: { en: "Building one application out of many tools that stay in sync", ja: "たくさんの道具を同期させて、1つのアプリケーションを組み立てる" },
    icon: "🔭",
    Body: FutureLesson,
    interview: futureInterview,
  },
];
