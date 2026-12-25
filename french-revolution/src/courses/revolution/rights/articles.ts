import type { Bi } from "../../../i18n";

/** One article as printed, `original`, with a plain translation. */
export type Text = Bi & { original: string };

/**
 * Six articles of the Declaration of the Rights of Man and of the Citizen (1789) beside the same
 * articles of Olympe de Gouges's Declaration of the Rights of Woman and of the Female Citizen
 * (September 1791). 1789: the text published by the Conseil constitutionnel. 1791: the first
 * edition on French Wikisource, in modern spelling.
 */
export const ARTICLES: readonly { n: number; y1789: Text; y1791: Text }[] = [
  {
    n: 1,
    y1789: {
      original: "Les hommes naissent et demeurent libres et égaux en droits. Les distinctions sociales ne peuvent être fondées que sur l'utilité commune.",
      en: "Men are born and remain free and equal in rights. Social distinctions may be based only on the common good.",
      ja: "人は、自由で権利において平等なものとして生まれ、そうありつづける。社会的な区別は、共同の利益にもとづく場合にしか設けることができない。",
    },
    y1791: {
      original: "La Femme naît libre et demeure égale à l'homme en droits. Les distinctions sociales ne peuvent être fondées que sur l'utilité commune.",
      en: "Woman is born free and remains equal to man in rights. Social distinctions may be based only on the common good.",
      ja: "女性は自由なものとして生まれ、権利において男性と平等でありつづける。社会的な区別は、共同の利益にもとづく場合にしか設けることができない。",
    },
  },
  {
    n: 2,
    y1789: {
      original: "Le but de toute association politique est la conservation des droits naturels et imprescriptibles de l'homme. Ces droits sont la liberté, la propriété, la sûreté, et la résistance à l'oppression.",
      en: "The aim of every political association is to preserve the natural rights of man, which can never be taken away. These rights are liberty, property, security, and resistance to oppression.",
      ja: "あらゆる政治的な結びつきの目的は、人が生まれながらに持ち、けっして失われることのない権利を守ることにある。その権利とは、自由、所有、安全、そして圧政への抵抗である。",
    },
    y1791: {
      original: "Le but de toute association politique est la conservation des droits naturels et imprescriptibles de la Femme et de l'Homme : ces droits sont la liberté, la propriété, la sûreté, et sur-tout la résistance à l'oppression.",
      en: "The aim of every political association is to preserve the natural rights of woman and man, which can never be taken away. These rights are liberty, property, security, and above all resistance to oppression.",
      ja: "あらゆる政治的な結びつきの目的は、女性と男性が生まれながらに持ち、けっして失われることのない権利を守ることにある。その権利とは、自由、所有、安全、そしてなによりも圧政への抵抗である。",
    },
  },
  {
    n: 6,
    y1789: {
      original: "La loi est l'expression de la volonté générale. Tous les citoyens ont droit de concourir personnellement, ou par leurs représentants, à sa formation. Elle doit être la même pour tous, soit qu'elle protège, soit qu'elle punisse. Tous les citoyens étant égaux à ses yeux sont également admissibles à toutes dignités, places et emplois publics, selon leur capacité, et sans autre distinction que celle de leurs vertus et de leurs talents.",
      en: "The law is the expression of the general will. All citizens have the right to take part in making it, in person or through their representatives. It must be the same for all, whether it protects or punishes. All citizens, being equal in its eyes, may hold any honor, post, or public office according to their ability, with no distinction but their virtues and talents.",
      ja: "法は一般意思の表明である。すべての市民は、自分で、または代表者を通じて、法を作ることに加わる権利を持つ。法は、守るときも罰するときも、すべての人に同じでなければならない。すべての市民は法の目から見て平等なので、能力に応じて、徳と才能のほかには区別なく、あらゆる地位や公職につくことができる。",
    },
    y1791: {
      original: "La Loi doit être l'expression de la volonté générale ; toutes les Citoyennes et Citoyens doivent concourir personnellement, ou par leurs représentants, à sa formation ; elle doit être la même pour tous : toutes les citoyennes et tous les citoyens, étant égaux à ses yeux, doivent être également admissibles à toutes dignités, places et emplois publics, selon leurs capacités, et sans autres distinctions que celles de leurs vertus et de leurs talents.",
      en: "The law must be the expression of the general will. All female and male citizens must take part in making it, in person or through their representatives. It must be the same for all. All female and male citizens, being equal in its eyes, must be able to hold any honor, post, or public office according to their abilities, with no distinctions but their virtues and talents.",
      ja: "法は一般意思の表明でなければならない。すべての女性市民と男性市民は、自分で、または代表者を通じて、法を作ることに加わらなければならない。法はすべての人に同じでなければならない。すべての女性市民と男性市民は法の目から見て平等なので、能力に応じて、徳と才能のほかには区別なく、あらゆる地位や公職につけなければならない。",
    },
  },
  {
    n: 10,
    y1789: {
      original: "Nul ne doit être inquiété pour ses opinions, même religieuses, pourvu que leur manifestation ne trouble pas l'ordre public établi par la loi.",
      en: "No one may be troubled for their opinions, even religious ones, as long as expressing them does not disturb the public order set by law.",
      ja: "だれも、その意見のために、たとえ宗教上の意見であっても、おびやかされてはならない。ただし、その表明が法の定める公の秩序を乱さないかぎりにおいてである。",
    },
    y1791: {
      original: "Nul ne doit être inquiété pour ses opinions mêmes fondamentales, la femme a le droit de monter sur l'échafaud ; elle doit avoir également celui de monter à la Tribune ; pourvu que ses manifestations ne troublent pas l'ordre public établi par la Loi.",
      en: "No one may be troubled for their opinions, even the most basic ones. Woman has the right to mount the scaffold; she must equally have the right to mount the speaker's platform, as long as her actions do not disturb the public order set by law.",
      ja: "だれも、その意見のために、たとえ根本的な意見であっても、おびやかされてはならない。女性には処刑台にのぼる権利がある。それなら、演壇にのぼる権利も同じように持たなければならない。ただし、その行いが法の定める公の秩序を乱さないかぎりにおいてである。",
    },
  },
  {
    n: 11,
    y1789: {
      original: "La libre communication des pensées et des opinions est un des droits les plus précieux de l'homme : tout citoyen peut donc parler, écrire, imprimer librement, sauf à répondre de l'abus de cette liberté dans les cas déterminés par la loi.",
      en: "The free communication of thoughts and opinions is one of the most precious rights of man. Every citizen may therefore speak, write, and print freely, but must answer for any abuse of this freedom in the cases the law defines.",
      ja: "思想と意見を自由に伝え合うことは、人のもっとも尊い権利の1つである。だからすべての市民は、自由に話し、書き、印刷することができる。ただし、法が定める場合には、この自由を乱用した責任を負う。",
    },
    y1791: {
      original: "La libre communication des pensées et des opinions est un des droits les plus précieux de la femme, puisque cette liberté assure la légitimité des pères envers les enfants. Toute Citoyenne peut donc dire librement, je suis mère d'un enfant qui vous appartient, sans qu'un préjugé barbare la force à dissimuler la vérité ; sauf à répondre de l'abus de cette liberté dans les cas déterminés par la Loi.",
      en: "The free communication of thoughts and opinions is one of the most precious rights of woman, since this freedom makes fathers answer for their children. Every female citizen may therefore say freely, \"I am the mother of a child who is yours\", without a cruel prejudice forcing her to hide the truth, but must answer for any abuse of this freedom in the cases the law defines.",
      ja: "思想と意見を自由に伝え合うことは、女性のもっとも尊い権利の1つである。この自由があれば、父親は子どもに対する責任を負うことになるからである。だからすべての女性市民は、野蛮な偏見のために真実を隠さなければならないことなく、「わたしはあなたの子どもの母親です」と自由に言うことができる。ただし、法が定める場合には、この自由を乱用した責任を負う。",
    },
  },
  {
    n: 13,
    y1789: {
      original: "Pour l'entretien de la force publique, et pour les dépenses d'administration, une contribution commune est indispensable : elle doit être également répartie entre tous les citoyens, en raison de leurs facultés.",
      en: "A common tax is needed to keep up the armed forces and pay for the administration. It must be shared equally among all citizens according to their means.",
      ja: "軍や警察を保ち、行政の費用をまかなうには、共同の税が欠かせない。その税は、すべての市民のあいだで、それぞれの力に応じて平等に分けられなければならない。",
    },
    y1791: {
      original: "Pour l'entretien de la force publique, et pour les dépenses d'administration, les contributions de la femme et de l'homme sont égales ; elle a part à toutes les corvées, à toutes les tâches pénibles ; elle doit donc avoir de même part à la distribution des places, des emplois, des charges, des dignités et de l'industrie.",
      en: "To keep up the armed forces and pay for the administration, the contributions of woman and man are equal. She takes part in all the forced labor and all the hard tasks, so she must have the same part in the sharing out of posts, jobs, offices, honors, and trades.",
      ja: "軍や警察を保ち、行政の費用をまかなうための女性と男性の負担は等しい。女性はあらゆる強制労働とつらい仕事を分けあっている。だから、地位、職、官職、名誉、そして商売の分配においても、同じだけの分け前を持たなければならない。",
    },
  },
];
