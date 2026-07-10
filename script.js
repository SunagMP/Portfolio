    (function () {
      /* ---------- THEME TOGGLE ---------- */
      var btn = document.getElementById('themeToggle');
      btn.addEventListener('click', function () {
        var cur = document.documentElement.getAttribute('data-theme');
        var prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
        var next;
        if (cur === 'dark') next = 'light';
        else if (cur === 'light') next = 'dark';
        else next = prefersDark ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', next);
      });

      /* ---------- CHAT ENGINE ---------- */
      var answers = {
        1: {
          q: "Tell me about yourself",
          a: [
            { t: "I'm <strong>Sunag MP</strong> — an AI/ML Engineer at Unisys, based in Bangalore. I graduated from <strong>CMR Institute of Technology</strong> with a CGPA of <em>9.19 / 10</em>, and jumped straight into building agentic AI systems." },
            { t: "My day-to-day is <strong>MCP servers</strong>, tool-calling architectures, and multi-cloud agent platforms on Azure AI Foundry and AWS Bedrock AgentCore. On the side I ship <strong>RAG apps</strong> and production ML pipelines." },
            { t: "Short version: I like systems that reason, tools that stay honest, and <em>code that ships</em>." }
          ]
        },
        2: {
          q: "What's your most impressive project?",
          a: [
            { t: "The <strong>Digital Agents Platform</strong> at Unisys — an agent-driven security &amp; ops platform where operators sign in with <em>Entra ID SSO</em> and hand cloud investigation off to AI agents across <strong>Azure, AWS, and Wiz</strong>." },
            { t: "Three services deployed together — a FastAPI Backend + API Security, a React Frontend , and a FastMCP data-tools server. Agents run on Azure AI Foundry, tools are called over <strong>MCP</strong>, and risky actions are gated behind <em>human-in-the-loop approval</em>." },
            { t: "It taught me how to bootstrap secrets from Key Vault, wire Workload Identity in AKS, and design a tool catalog that stays clean as it grows." }
          ]
        },
        3: {
          q: "Why should we hire you?",
          a: [
            { t: "Three reasons:" },
            {
              t: "<ul>" +
                "<li><strong>One</strong> — I've already built production-grade agent platforms end-to-end, not just followed tutorials.</li>" +
                "<li><strong>Two</strong> — I understand the whole stack: from MCP protocol details, to CI/CD pipelines with DVC and MLflow, to React 19 frontends.</li>" +
                "<li><strong>Three</strong> — I ship. Every project in this portfolio is real, runs, and taught me something specific.</li>" +
                "</ul>"
            },
            { t: "I don't stall on ambiguity, I converge fast, and I'd rather cut a good version than plan a perfect one." }
          ]
        },
        4: {
          q: "What's your experience with agentic AI?",
          a: [
            { t: "Deep, current, and hands-on. Some things I've built:" },
            {
              t: "<ul>" +
                "<li>An <strong>MCP server</strong> exposing web-scraping, multi-provider DB ops, PDF &amp; Excel KB tools.</li>" +
                "<li>A multi-cloud <strong>agent platform</strong> on Azure AI Foundry with human-in-the-loop approval.</li>" +
                "<li>An observability-first agent platform on <strong>AWS Bedrock AgentCore</strong>.</li>" +
                "</ul>"
            },
            { t: "I move fluently between <em>MCP, LangChain, LangGraph</em>, and native platform SDKs, and I've worked through all four tool-calling patterns — simple, sequential, parallel, complex — and the latency / cost trade-offs each brings." }
          ]
        },
        5: {
          q: "What do you bring to a team?",
          a: [
            { t: "<strong>Curiosity that turns into shipping.</strong> I move from spec to working code fast — the MCP project was me reading the protocol on a Monday and running a server with four tool families by Friday." },
            { t: "I write documentation people <em>actually use</em> (see my project READMEs), I default to readable code, and I'm allergic to fake completeness." },
            { t: "I'd rather ship a small correct thing than a large half-finished one." }
          ]
        },
        6: {
          q: "Where do you see yourself in 3 years?",
          a: [
            { t: "Owning <strong>agent platforms end-to-end</strong> — architecture, tool design, evals, and the messy human-approval loop that makes them safe to actually deploy." },
            { t: "I want to be the person a team calls when they need to take a research prototype and turn it into a <em>platform hundreds of operators trust</em>." }
          ]
        }
      };

      var log = document.getElementById('chatlog');
      var promptsRow = document.getElementById('prompts');
      var busy = false;

      function el(tag, cls, html) {
        var e = document.createElement(tag);
        if (cls) e.className = cls;
        if (html !== undefined) e.innerHTML = html;
        return e;
      }
      function scrollLog() { log.scrollTop = log.scrollHeight; }

      function addUserMsg(text) {
        var m = el('div', 'msg user');
        m.appendChild(el('div', 'who', 'You'));
        m.appendChild(el('div', 'bubble', text));
        log.appendChild(m);
        scrollLog();
      }

      function addTyping() {
        var m = el('div', 'msg');
        m.appendChild(el('div', 'who', 'Sunag.ai'));
        var typing = el('div', 'typing');
        typing.innerHTML = '<i></i><i></i><i></i>';
        m.appendChild(typing);
        log.appendChild(m);
        scrollLog();
        return m;
      }

      function streamInto(bubble, html, done) {
        var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (reduced) { bubble.innerHTML = html; done && done(); return; }

        var tokens = html.match(/(<[^>]+>|&[^;]+;|.)/g) || [];
        var i = 0;
        var cursor = '<span class="cursor" aria-hidden="true"></span>';
        var buffer = '';

        function tick() {
          if (i >= tokens.length) {
            bubble.innerHTML = buffer;
            done && done();
            return;
          }
          var tok = tokens[i++];
          buffer += tok;
          bubble.innerHTML = buffer + cursor;
          scrollLog();
          var delay = 12;
          if (tok === '.' || tok === '!' || tok === '?') delay = 90;
          else if (tok === ',' || tok === ';') delay = 40;
          else if (tok === ' ') delay = 18;
          setTimeout(tick, delay);
        }
        tick();
      }

      function addBotBubbles(chunks, done) {
        var i = 0;
        var typingMsg = addTyping();

        function next() {
          if (i === 0) {
            setTimeout(function () {
              typingMsg.removeChild(typingMsg.lastChild);
              var b = el('div', 'bubble', '');
              typingMsg.appendChild(b);
              streamInto(b, chunks[i].t, afterChunk);
            }, 550);
          } else {
            var m = el('div', 'msg');
            m.appendChild(el('div', 'who', 'Sunag.ai'));
            var b = el('div', 'bubble', '');
            m.appendChild(b);
            log.appendChild(m);
            scrollLog();
            setTimeout(function () { streamInto(b, chunks[i].t, afterChunk); }, 250);
          }
        }
        function afterChunk() {
          i++;
          if (i < chunks.length) next();
          else done && done();
        }
        next();
      }

      function ask(qid) {
        if (busy) return;
        var pack = answers[qid];
        if (!pack) return;
        busy = true;

        var firstBot = document.getElementById('firstBot');
        if (firstBot) { firstBot.remove(); }

        addUserMsg(pack.q);
        var btns = promptsRow.querySelectorAll('.prompt');
        btns.forEach(function (b) { if (b.getAttribute('data-q') === String(qid)) b.disabled = true; });

        addBotBubbles(pack.a, function () {
          busy = false;
          var stillEnabled = Array.from(btns).filter(function (b) { return !b.disabled; });
          if (stillEnabled.length === 0) {
            var closer = el('div', 'msg');
            closer.appendChild(el('div', 'who', 'Sunag.ai'));
            closer.appendChild(el('div', 'bubble', "That's my rehearsed set. Scroll down for the receipts — three shipped Unisys platforms, six side projects, three fresh certifications."));
            log.appendChild(closer);
            scrollLog();
          }
        });
      }

      promptsRow.addEventListener('click', function (e) {
        var t = e.target.closest('.prompt');
        if (!t) return;
        var qid = t.getAttribute('data-q');
        ask(qid);
      });

      /* ---------- COUNTERS ---------- */
      var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      var counterEls = document.querySelectorAll('[data-count]');

      function animateCount(el) {
        var target = parseInt(el.getAttribute('data-count'), 10);
        if (isNaN(target)) return;
        if (reduce) { el.textContent = target; return; }
        var start = 0;
        var dur = 900;
        var t0 = performance.now();
        function step(now) {
          var p = Math.min(1, (now - t0) / dur);
          var eased = 1 - Math.pow(1 - p, 3);
          el.textContent = Math.round(start + (target - start) * eased);
          if (p < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
      }

      if ('IntersectionObserver' in window) {
        var io = new IntersectionObserver(function (entries) {
          entries.forEach(function (en) {
            if (en.isIntersecting) {
              animateCount(en.target);
              io.unobserve(en.target);
            }
          });
        }, { threshold: 0.5 });
        counterEls.forEach(function (n) { io.observe(n); });
      } else {
        counterEls.forEach(animateCount);
      }
    })();
  
