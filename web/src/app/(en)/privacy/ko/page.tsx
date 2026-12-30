import type { Metadata } from "next";
import { pageMetadata } from "@/lib/page-metadata";
import { shareImage } from "@/lib/share-card/section";
import { SiteHeaderA } from "@/components/brand-a/site-header";
import { SiteFooterA } from "@/components/brand-a/site-footer";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ManageConsentButton } from "@/components/manage-consent-button";
import { isOpen } from "@/lib/newyear/open.server";

/** The New Year event is a part of this page only while it is open; its day is the day it opens. */
const updated = (event: boolean) => (event ? "2026년 12월 31일" : "2026년 12월 28일");

export const metadata: Metadata = pageMetadata({
  title: "개인정보 처리방침 — oh-my-design",
  description: "oh-my-design이 수집하는 최소한의 정보(익명 이용 통계, 계정·광고 없음)를 쉬운 말로 정리했습니다.",
  path: "/privacy/ko", locale: "ko", languages: { en: "/privacy", ko: "/privacy/ko", "x-default": "/privacy" }, image: shareImage("home", "ko"),
});

function Section({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <section className="mt-8">
      <h2 className="text-base font-semibold tracking-tight text-foreground">
        제{n}조 ({title})
      </h2>
      <div className="mt-2 space-y-2 text-sm leading-relaxed text-muted-foreground">
        {children}
      </div>
    </section>
  );
}

export default function PrivacyKoPage() {
  const event = isOpen(), UPDATED = updated(event);
  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeaderA locale="ko" />

      <article id="main" className="mx-auto max-w-3xl px-4 sm:px-6 pt-12 pb-24">
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> 홈
        </Link>

        <div className="mb-3 text-[11px] font-semibold uppercase tracking-[0.15em] text-muted-foreground">
          Privacy
        </div>
        <h1 className="text-3xl font-bold leading-[1.1] tracking-tight sm:text-4xl">
          개인정보 처리방침
        </h1>
        <p className="mt-3 text-xs text-muted-foreground">시행일자: {UPDATED}</p>

        <p className="mt-6 text-sm leading-relaxed text-muted-foreground">
          oh-my-design은 회원가입·로그인이 없는 오픈소스 서비스입니다. 이름·이메일
          등 개인을 식별하는 정보를 요청하지 않으며, 데이터를 판매하거나 광고에
          이용하지 않습니다.{event ? " 다만 새해 포스터 행사에서는 사진 한 장을 고르고 포스터에 이름을 적으실 수 있습니다. 저희는 그 이름을 받지 않으며, 사진은 제13조에 적은 대로만 다룹니다." : null}{" "}
          서비스 개선을 위해 수집하는 익명 이용 통계의 범위를 아래와 같이 안내합니다.
        </p>

        <Section n={1} title="개인정보의 처리 목적">
          <p>서비스 개선 및 이용 통계 분석(어떤 페이지·레퍼런스가 유용한지 파악),
            오류 진단을 목적으로만 익명 이용 데이터를 처리합니다.</p>
        </Section>

        <Section n={2} title="처리하는 개인정보 항목">
          <p>이용 행태 이벤트(페이지·레퍼런스 조회, select/generate/download/copy),
            쿠키 및 브라우저 로컬스토리지 식별자. 동의 배너 노출 판단을 위한
            대략적 국가(EEA 여부 판별용)는 서버에서 일시적으로만 확인하며 저장하지
            않습니다. IP 주소는 자체 카운터에 저장하지 않습니다.
            Vercel Web Analytics는 페이지 조회 시 페이지 경로, 유입 경로(리퍼러),
            국가, 기기 유형만 집계하며 쿠키나 브라우저 저장소를 쓰지 않습니다.</p>
          {event ? (
            <p>새해 포스터 행사에서는 고르신 사진 한 장, 쿠키에 담긴 임의의 번호, 장수를 세려고
              원래 값이 드러나지 않게 바꾼 값, 봇 확인에 쓰는 요청 정보를 처리합니다(제13조).</p>
          ) : null}
        </Section>

        <Section n={3} title="개인정보의 처리 및 보유 기간">
          <p>Google Analytics 이벤트 데이터는 GA4 설정값(최대 14개월)에 따라 보유
            후 파기합니다. 자체 인기 카운터는 누적 합계만 보관하며 개인정보를
            포함하지 않습니다. 자체 단축 링크(oh-my-design.kr/go/…)는 링크·날짜·국가별
            클릭 합계만 집계하며, 쿠키를 쓰지 않고 IP 주소와 User-Agent를 저장하지 않습니다.</p>
        </Section>

        <Section n={4} title="개인정보 처리의 위탁">
          <p>원활한 서비스 제공을 위해 아래와 같이 개인정보 처리 업무를 위탁하고
            있습니다.</p>
          <ul className="ml-4 list-disc space-y-1">
            <li>Google LLC (Google Analytics, Search Console) — 이용 통계 및 검색 성과 분석</li>
            <li>Vercel, Inc. — 웹사이트 호스팅 및 쿠키 없는 페이지 조회 통계(Web Analytics){event ? ", 새해 포스터 행사의 봇 확인(BotID)" : null}</li>
            <li>Upstash, Inc. — 인기 레퍼런스 집계(개인정보 미포함){event ? ", 새해 포스터 행사의 하루 장수 세기(제13조)" : null}</li>
            {event ? <li>OpenAI — 새해 포스터 그리기(동의하고 보내신 사진 한 장)</li> : null}
          </ul>
        </Section>

        <Section n={5} title="개인정보의 국외 이전">
          <p>위 수탁자는 국외에서 서비스를 운영하므로, 익명 이용 분석 데이터가
            국외로 이전됩니다.</p>
          <ul className="ml-4 list-disc space-y-1">
            <li><strong className="font-medium text-foreground">이전받는 자(수탁자):</strong> Google LLC, Vercel Inc.</li>
            <li><strong className="font-medium text-foreground">이전 항목:</strong> 익명 이용 분석 이벤트, 쿠키·로컬스토리지 식별자 (IP·국가정보 미전송)</li>
            <li><strong className="font-medium text-foreground">이전 국가:</strong> 미국(United States)</li>
            <li><strong className="font-medium text-foreground">이전 일시 및 방법:</strong> 서비스 이용 시점에 네트워크를 통해 전송</li>
            <li><strong className="font-medium text-foreground">이용 목적 및 보유 기간:</strong> 이용 통계 분석 / 각 사업자의 보존 정책에 따름(GA 최대 14개월)</li>
            <li><strong className="font-medium text-foreground">안전장치:</strong> Google LLC는 EU–US Data Privacy Framework 자가인증.</li>
            <li><strong className="font-medium text-foreground">거부 방법 및 효과:</strong> EU·영국·스위스 외 지역은 배너의 &lsquo;Decline&rsquo; 또는 브라우저 설정·옵트아웃으로 거부 가능하며, 거부 시 분석 데이터가 수집되지 않습니다.</li>
          </ul>
          <p className="mt-2">Upstash, Inc.(인기 집계 호스팅)는 이벤트명과 레퍼런스
            ID만 저장하므로 개인정보를 국외로 이전하지 않습니다.{event ? " 다만 새해 포스터 행사에서는 하루 장수를 세는 값도 저장합니다(제13조)." : null}</p>
          {event ? (
            <>
              <p className="mt-2">새해 포스터 행사에서는 동의하고 보내신 사진이 국외로 이전됩니다.</p>
              <ul className="ml-4 list-disc space-y-1">
                <li><strong className="font-medium text-foreground">이전받는 자(수탁자):</strong> OpenAI</li>
                <li><strong className="font-medium text-foreground">이전 항목:</strong> 고르신 사진 한 장</li>
                <li><strong className="font-medium text-foreground">이전 국가:</strong> 미국(United States)</li>
                <li><strong className="font-medium text-foreground">이전 일시 및 방법:</strong> 두 가지에 동의하고 &lsquo;포스터 만들기&rsquo;를 누를 때 암호화된 연결로 전송. 그림을 받지 못해 &lsquo;다시 해 보기&rsquo;를 누르면 한 번 더 전송</li>
                <li><strong className="font-medium text-foreground">이용 목적 및 보유 기간:</strong> 포스터 그리기 / 최대 30일, 법에 따라 더 오래 보관할 수 있음</li>
                <li><strong className="font-medium text-foreground">거부 방법 및 효과:</strong> 동의하지 않으면 사진을 보내지 않으며, 배민 느낌만 만들 수 있습니다.</li>
              </ul>
              <p className="mt-2">봇 확인에 쓰는 요청 정보는 Vercel Inc.로 전송됩니다(제13조).</p>
            </>
          ) : null}
        </Section>

        <Section n={6} title="정보주체의 권리·의무 및 행사 방법">
          <p>정보주체는 열람·정정·삭제·처리정지를 요구할 수 있으며,{" "}
            <a href="mailto:gkffhdnls13@gmail.com" className="underline underline-offset-2 hover:text-foreground">gkffhdnls13@gmail.com</a>{" "}
            으로 요청할 수 있습니다.</p>
        </Section>

        <Section n={7} title="개인정보의 파기">
          <p>보유 기간이 경과한 개인정보는 지체 없이 파기합니다. 자체 카운터는
            개인정보를 보유하지 않습니다.{event ? " 새해 포스터 행사에서 하루 장수를 세는 값은 다음에 오는 오전 9시에 지워집니다(제13조)." : null}</p>
        </Section>

        <Section n={8} title="쿠키 등 자동 수집 장치의 설치·운영 및 거부">
          <p>서비스는 쿠키 및 로컬스토리지를 사용합니다. 브라우저 설정에서 쿠키
            저장을 거부할 수 있으며,{" "}
            <a href="https://tools.google.com/dlpage/gaoptout" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-foreground">Google Analytics 옵트아웃 애드온</a>{" "}
            으로 분석 수집을 차단할 수 있습니다.</p>
          <p>Vercel Web Analytics는 쿠키를 설치하지 않으며, 방문 구분에 쓰는 요청
            해시는 Vercel이 24시간 후 폐기합니다. 배너에서 거부하면 이 집계도
            중단됩니다.</p>
          {event ? (
            <p>새해 포스터 행사 페이지는 쿠키 <code className="rounded bg-muted px-1 py-0.5 font-mono text-xs">ny</code>를 저장합니다.
              하루 장수를 세는 데만 쓰고, 다음에 오는 오전 9시에 지워집니다(제13조).
              AI로 그리는 포스터를 요청하시면 봇 확인에 쓰는 쿠키(이름이 KP_로 시작)가 저장될 수
              있습니다(제13조).</p>
          ) : null}
          <p>이미 동의하셨더라도 언제든{" "}
            <ManageConsentButton label="분석 동의 설정 다시 열기" />
            를 통해 철회(처리정지)할 수 있습니다.</p>
        </Section>

        <Section n={9} title="개인정보의 안전성 확보 조치">
          <p>최소 수집 원칙, 접근 통제, IP 미수집을 통해 개인정보를 안전하게
            관리합니다.{event ? " 새해 포스터 행사에서는 IP 주소를 원래 값이 드러나지 않게 바꾼 값만 저장합니다(제13조)." : null}</p>
        </Section>

        <Section n={10} title="개인정보 보호책임자">
          <p>개인정보 처리에 관한 문의·불만은{" "}
            <a href="mailto:gkffhdnls13@gmail.com" className="underline underline-offset-2 hover:text-foreground">gkffhdnls13@gmail.com</a>{" "}
            으로 연락해 주시기 바랍니다.</p>
        </Section>

        <Section n={11} title="권익침해 구제 방법">
          <p>아래 기관에 분쟁 해결·상담을 신청할 수 있습니다.</p>
          <ul className="ml-4 list-disc space-y-1">
            <li>개인정보분쟁조정위원회 (1833-6972, kopico.go.kr)</li>
            <li>개인정보침해신고센터 (118, privacy.kisa.or.kr)</li>
            <li>대검찰청 (1301) · 경찰청 (182)</li>
          </ul>
        </Section>

        <Section n={12} title="읽기 전용 커넥터(MCP)">
          <p>v2 읽기 전용{" "}
            <code className="rounded bg-muted px-1 py-0.5 font-mono text-xs">oh-my-design.kr/api/mcp</code>{" "}
            커넥터는 도구별·레퍼런스별 호출 수와 MCP가 아닌 GET 요청의 일별 합계만 기록합니다.
            이 집계에는 검색 문구, IP 주소, 계정, 원본 User-Agent 등 개인에 관한 정보가 없습니다.
            요청 횟수 제한에는 60초 후 만료되는 키 기반 해시를 사용합니다. 검색은 전부 자체 서버에서 처리하며, 검색 문구를 다른 서비스로 보내거나 저장하지 않습니다.</p>
          <p>커넥터 없이 주소로 찾을 때(oh-my-design.kr/find.md)는 검색 문구가 주소에 들어가므로
            호스팅 업체(Vercel)의 접속 기록에 남을 수 있습니다. 저희는 이 문구를 따로 저장하거나 집계하지 않습니다.</p>
        </Section>

        {event ? (
          <Section n={13} title="새해 포스터 행사">
            <p>새해 포스터 행사는 1월 8일 오전 9시까지 열립니다. AI로 그리는 느낌을 고르고
              두 가지에 동의하시면, 고르신 사진 한 장을 포스터를 그리려고 미국의 OpenAI에
              보냅니다. 저희는 사진과 포스터를 저장하지 않습니다. OpenAI는 나쁜 쓰임을
              막으려고 최대 30일 보관할 수 있고, 법에 따라 더 오래 보관할 수도 있습니다.
              배민 느낌은 사진을 보내지 않습니다.</p>
            <p>AI로 그리는 포스터는 한 브라우저에서 하루 세 장까지 만들 수 있어 장수를 셉니다.
              행사 페이지를 열면 임의의 번호를 담은 쿠키 <code className="rounded bg-muted px-1 py-0.5 font-mono text-xs">ny</code>를
              브라우저에 저장합니다. AI로 그리는 포스터를 요청하시면 이 번호와 IP 주소를 각각
              원래 값이 드러나지 않는 값(키 기반 해시)으로 바꾸고, Upstash에서 그 값별로 장수와
              요청 횟수를 셉니다. 쿠키가 없으면 번호 대신 IP 주소와 브라우저 정보(User-Agent)를
              합쳐 바꾼 값을 씁니다. IP 주소 자체와 사진은 저장하지 않습니다. 쿠키와 이 기록은
              한국 시간으로 다음에 오는 오전 9시에 지워집니다.</p>
            <p>AI로 그리는 포스터를 요청하시면 Vercel BotID가 브라우저에서 확인용 코드를 실행하고,
              Vercel이 그 결과와 요청 정보(헤더)를 검사해 자동화된 프로그램이 보낸 요청인지
              판단합니다.</p>
          </Section>
        ) : null}

        <Section n={event ? 14 : 13} title="처리방침의 변경">
          <p>본 방침의 내용이 변경되는 경우 본 페이지와 상단의 시행일자를 통해
            안내합니다. (시행일자: {UPDATED})</p>
        </Section>
      </article>
      <SiteFooterA locale="ko" />
    </div>
  );
}
