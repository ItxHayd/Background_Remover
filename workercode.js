export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    const corsHeaders = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    };

    if (request.method === "OPTIONS") {
      return new Response(null, { headers: corsHeaders });
    }

    if (url.pathname === "/") {
      return Response.json({ status: "ok" }, { headers: corsHeaders });
    }

    if (url.pathname === "/health") {
      return Response.json({ status: "ok" }, { headers: corsHeaders });
    }

    if (url.pathname === "/bg-remover" && request.method === "POST") {
      try {
        const formData = await request.formData();
        const file = formData.get("file");

        if (!file) {
          return Response.json(
            { error: "No file uploaded" },
            { status: 400, headers: corsHeaders }
          );
        }

        // Convert uploaded file to base64 string without data: prefix
        const arrayBuffer = await file.arrayBuffer();
        const base64Image = btoa(
          new Uint8Array(arrayBuffer).reduce(
            (data, byte) => data + String.fromCharCode(byte),
            ""
          )
        );

        // Call Bria v2 Background Removal API (RMBG 3.0)
        const apiResponse = await fetch(
          "https://engine.prod.bria-api.com/v2/image/edit/remove_background",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "api_token": env.BRIA_API_KEY || env.BRIA_API_TOKEN,
              "User-Agent": "BriaPlatform/APIdocs/LLMsAgent",
            },
            body: JSON.stringify({
              file: base64Image,
              model: "RMBG3",
              sync: true,
            }),
          }
        );

        if (!apiResponse.ok) {
          const errText = await apiResponse.text();
          return Response.json(
            { error: errText },
            { status: apiResponse.status, headers: corsHeaders }
          );
        }

        const contentType = apiResponse.headers.get("content-type") || "";

        // If Bria returned the raw image blob directly
        if (contentType.includes("image/")) {
          const resultBlob = await apiResponse.blob();
          return new Response(resultBlob, {
            headers: {
              ...corsHeaders,
              "Content-Type": contentType,
            },
          });
        }

        // If Bria returned a JSON payload with the result image URL
        const jsonResult = await apiResponse.json();
        const outputUrl =
          jsonResult.result_url ||
          jsonResult.result?.[0]?.image_url ||
          jsonResult.result?.[0] ||
          jsonResult.image_url;

        if (outputUrl && typeof outputUrl === "string") {
          const imageFetch = await fetch(outputUrl);
          const imageBlob = await imageFetch.blob();
          return new Response(imageBlob, {
            headers: {
              ...corsHeaders,
              "Content-Type": "image/png",
            },
          });
        }

        return Response.json(
          { error: "Unexpected response format from Bria API", details: jsonResult },
          { status: 500, headers: corsHeaders }
        );
      } catch (err) {
        return Response.json(
          { error: err.message },
          { status: 500, headers: corsHeaders }
        );
      }
    }

    return Response.json(
      { error: "Not found" },
      { status: 404 }
    );
  },
};
