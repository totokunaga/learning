import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { T, useT } from "../../../i18n";
import { DIMENSIONS } from "./dimensions";

export function Table() {
  const t = useT();
  const [open, setOpen] = useState<string | null>(DIMENSIONS[0]!.id);

  return (
    <div className="cmp-table">
      <div className="cmp-dim-cols" aria-hidden>
        <span />
        <span>
          <T en="Traditional" ja="従来の開発" />
        </span>
        <span>
          <T en="Factory" ja="ファクトリー" />
        </span>
      </div>
      {DIMENSIONS.map((d) => {
        const on = open === d.id;
        return (
          <div key={d.id} className={on ? "cmp-dim on" : "cmp-dim"}>
            <button type="button" className="cmp-dim-head" aria-expanded={on} onClick={() => setOpen(on ? null : d.id)}>
              <span className="cmp-dim-name">
                <span className="cmp-dim-mark" aria-hidden>
                  ›
                </span>
                {t(d.name)}
              </span>
              <span>
                <span className="cmp-dim-side">
                  <T en="Traditional" ja="従来の開発" />
                </span>
                {t(d.traditional)}
              </span>
              <span>
                <span className="cmp-dim-side">
                  <T en="Factory" ja="ファクトリー" />
                </span>
                {t(d.factory)}
              </span>
            </button>
            <AnimatePresence initial={false}>
              {on && (
                <motion.div className="cmp-dim-body" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.2 }}>
                  <div className="cmp-dim-inner">
                    <p>{t(d.more)}</p>
                    <dl>
                      <div className="traditional">
                        <dt>
                          <T en="Traditional fits better when" ja="従来の開発が向いているのは" />
                        </dt>
                        <dd>{t(d.traditionalFits)}</dd>
                      </div>
                      <div className="factory">
                        <dt>
                          <T en="The factory fits better when" ja="ファクトリーが向いているのは" />
                        </dt>
                        <dd>{t(d.factoryFits)}</dd>
                      </div>
                    </dl>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
      <p className="cmp-small">
        <T en="The advice on which way fits better is this course's own judgment." ja="どちらが向いているかは、このコースとしての判断です。" />
      </p>
    </div>
  );
}
