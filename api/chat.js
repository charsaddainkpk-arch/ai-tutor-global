exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: JSON.stringify({ error: { message: 'Method Not Allowed' } }) };
  }
  try {
    const body = JSON.parse(event.body || '{}');
    const messages = body.messages || [];
    const max_tokens = body.max_tokens || 2048;
    const safeMessages = messages.map(m => ({
      role: m.role,
      content: typeof m.content === 'string' ? m.content.slice(0, 20000) : m.content
    }));
    const groqRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.GROQ_KEY}`
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages: safeMessages,
        max_tokens: max_tokens,
        temperature: 0.7
      })
    });
    const text = await groqRes.text();
    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
      body: text
    };
  } catch (error) {
    return {
      statusCode: 500,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: { message: error.message } })
    };
  }
};
