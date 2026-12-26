import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

async function resolveActiveEditionPath() {
  const backendUrl = process.env.BACKEND_URL || process.env.NEXT_PUBLIC_BACKEND_URL;
  if (!backendUrl) {
    return "/zaitun/2026/12";
  }

  // 1. Primary endpoint: GET /api/editions/active (BE-v3)
  try {
    const res = await fetch(`${backendUrl}/api/editions/active`, {
      cache: "no-store",
    });
    if (res.ok) {
      const json = await res.json();
      const ed = json?.data;
      if (ed?.id && ed?.year) {
        return `/zaitun/${ed.year}/${ed.id}`;
      }
    }
  } catch (_err) {
    // Fallback below
  }

  // 2. Compatible fallback: GET /api/core/editions (returns { editions, activeEdition })
  try {
    const res = await fetch(`${backendUrl}/api/core/editions`, {
      cache: "no-store",
    });
    if (res.ok) {
      const json = await res.json();
      const activeId = Number(json?.data?.activeEdition || 0);
      const editions = Array.isArray(json?.data?.editions) ? json.data.editions : [];

      if (activeId > 0) {
        const matched = editions.find((e) => Number(e?.id) === activeId);
        if (matched?.id && matched?.year) {
          return `/zaitun/${matched.year}/${matched.id}`;
        }

        const infoRes = await fetch(`${backendUrl}/api/editions/${activeId}`, {
          cache: "no-store",
        });
        if (infoRes.ok) {
          const infoJson = await infoRes.json();
          const infoEd = infoJson?.data;
          if (infoEd?.id && infoEd?.year) {
            return `/zaitun/${infoEd.year}/${infoEd.id}`;
          }
        }
      }

      const published = editions
        .filter((e) => e?.publishedAt && e?.id && e?.year)
        .sort((a, b) => Number(b.id) - Number(a.id));
      if (published.length > 0) {
        return `/zaitun/${published[0].year}/${published[0].id}`;
      }
    }
  } catch (_err) {
    // Fallback below
  }

  // 3. Secondary fallback: GET /api/editions (latest published edition)
  try {
    const res = await fetch(`${backendUrl}/api/editions`, {
      cache: "no-store",
    });
    if (res.ok) {
      const json = await res.json();
      const editions = Array.isArray(json?.data) ? json.data : [];
      const latest = editions
        .filter((e) => e?.id && e?.year)
        .sort((a, b) => Number(b.id) - Number(a.id))[0];
      if (latest) {
        return `/zaitun/${latest.year}/${latest.id}`;
      }
    }
  } catch (_err) {
    // Final fallback below
  }

  return "/zaitun/2026/12";
}

export default async function ZaitunIndexPage() {
  const targetPath = await resolveActiveEditionPath();
  redirect(targetPath);
}
