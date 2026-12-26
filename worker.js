export default {
  async fetch(request, env) {
    const cors = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    };
    if (request.method === "OPTIONS") return new Response(null, { headers: cors });
    if (request.method !== "POST") return Response.json({ error: "فقط POST مجاز است" }, { status: 405, headers: cors });

    try {
      const form = await request.formData();
      const file = form.get("file");
      if (!file || typeof file === "string") {
        return Response.json({ error: "فایل HTML ارسال نشده است" }, { status: 400, headers: cors });
      }
      if (!/\.html?$/i.test(file.name)) {
        return Response.json({ error: "فقط فایل HTML مجاز است" }, { status: 400, headers: cors });
      }
      if (file.size > 45000) {
        return Response.json({ error: "حداکثر حجم فایل 45 کیلوبایت است" }, { status: 413, headers: cors });
      }

      const bytes = new Uint8Array(await file.arrayBuffer());
      let binary = "";
      for (let i = 0; i < bytes.length; i += 0x8000) {
        binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
      }
      const htmlBase64 = btoa(binary);

      const api = `https://api.github.com/repos/${env.REPO_OWNER}/${env.REPO_NAME}/dispatches`;
      const gh = await fetch(api, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${env.GITHUB_TOKEN}`,
          "Accept": "application/vnd.github+json",
          "X-GitHub-Api-Version": "2022-11-28",
          "Content-Type": "application/json",
          "User-Agent": "html-to-apk-worker"
        },
        body: JSON.stringify({
          event_type: "build_html_apk",
          client_payload: { html_base64: htmlBase64 }
        })
      });

      if (!gh.ok) {
        const detail = await gh.text();
        return Response.json({ error: "GitHub درخواست را نپذیرفت: " + detail.slice(0, 300) }, { status: 502, headers: cors });
      }

      return Response.json({
        ok: true,
        message: "درخواست ساخت ثبت شد",
        actions_url: `https://github.com/${env.REPO_OWNER}/${env.REPO_NAME}/actions`
      }, { headers: cors });
    } catch (err) {
      return Response.json({ error: err.message || "خطای ناشناخته" }, { status: 500, headers: cors });
    }
  }
};
