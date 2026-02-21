
export default {
  async fetch(request, env) {
    // Gérer les requêtes CORS (Options)
    if (request.method === "OPTIONS") {
      return new Response(null, {
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Methods": "POST, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type",
        },
      });
    }

    // Gérer uniquement les requêtes POST
    if (request.method !== "POST") {
      return new Response("Method Not Allowed", { status: 405 });
    }

    try {
      const { text, langue, format } = await request.json();

      if (!text) {
        return new Response(JSON.stringify({ error: "Texte manquant" }), {
          status: 400,
          headers: {
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*",
          },
        });
      }

      // Construction du prompt pour Llama 3
      const systemPrompt = `Tu es un assistant expert en résumé de documents. 
      Ta tâche est de résumer le texte fourni par l'utilisateur.
      
      Instructions strictes :
      1. Langue du résumé : ${langue}
      2. Format du résumé : ${format}
      3. Sois précis, concis et fidèle au texte original.
      4. Si le texte contient une description d'image en base64 (commençant par "data:image"), indique que tu ne peux pas voir l'image directement mais résume tout texte contextuel fourni autour. (Note: Le modèle actuel est text-only).
      `;

      const userMessage = `Voici le texte à résumer :\n\n${text}`;

      // Appel à Cloudflare Workers AI
      const response = await env.AI.run("@cf/meta/llama-3-8b-instruct", {
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userMessage },
        ],
      });

      return new Response(JSON.stringify({ summary: response.response }), {
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*",
        },
      });
    } catch (error) {
      return new Response(JSON.stringify({ error: error.message }), {
        status: 500,
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*",
        },
      });
    }
  },
};
