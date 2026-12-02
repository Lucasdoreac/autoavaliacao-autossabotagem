// Põe o gráfico de resultados na paleta da página (cores e fonte do CSS), nos temas claro e escuro.
// Só aparência: não mexe em pontuação, respostas nem interpretação.
(function () {
    function cor(nome) {
        return getComputedStyle(document.documentElement).getPropertyValue(nome).trim();
    }

    function aplicar() {
        var carimbo = cor('--carimbo');
        if (typeof categories !== 'undefined' && /^#[0-9a-f]{6}$/i.test(carimbo)) {
            categories.forEach(function (c) { c.color = carimbo; });
        }
        if (typeof Chart === 'undefined') return;
        var d = Chart.defaults;
        d.font.family = '"Atkinson Hyperlegible", system-ui, sans-serif';
        d.font.size = 13;
        d.color = cor('--apagado');
        d.borderColor = cor('--linha');
        try {
            var r = d.scales.radialLinear;
            r.ticks.backdropColor = 'transparent';
            r.ticks.color = cor('--apagado');
            r.grid.color = cor('--linha');
            r.angleLines.color = cor('--linha');
            r.pointLabels.color = cor('--tinta');
            r.pointLabels.font = { family: d.font.family, size: 12, weight: '700' };
        } catch (e) { /* versão do Chart.js sem essas chaves: fica o padrão */ }
    }

    function quebrar(texto, max) {
        var linhas = [], atual = '';
        texto.split(' ').forEach(function (p) {
            if ((atual + ' ' + p).trim().length > max && atual) { linhas.push(atual); atual = p; }
            else { atual = (atual + ' ' + p).trim(); }
        });
        if (atual) linhas.push(atual);
        return linhas;
    }

    function atualizarGrafico() {
        aplicar();
        if (typeof Chart === 'undefined' || !Chart.getChart) return;
        var canvas = document.getElementById('results-chart');
        var grafico = canvas && Chart.getChart(canvas);
        if (!grafico) return;
        var carimbo = cor('--carimbo');
        var s = grafico.options.scales && grafico.options.scales.r;
        grafico.data.datasets.forEach(function (ds) {
            ds.backgroundColor = carimbo + '2e';
            ds.borderColor = carimbo;
            ds.pointBackgroundColor = carimbo;
            ds.pointBorderColor = carimbo;
        });
        // nomes longos das áreas quebram em linhas, para caber no celular
        var estreito = window.matchMedia('(max-width: 32rem)').matches;
        grafico.data.labels = categories.map(function (c) { return quebrar(c.name, estreito ? 13 : 16); });
        if (s) s.pointLabels.font = { family: Chart.defaults.font.family, size: estreito ? 10 : 12, weight: '700' };
        grafico.options.maintainAspectRatio = false;
        if (s) {
            s.ticks.color = cor('--apagado'); s.grid.color = cor('--linha');
            s.angleLines.color = cor('--linha'); s.pointLabels.color = cor('--tinta');
        }
        grafico.update('none');
    }

    aplicar();
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', atualizarGrafico);
    // o script cria o gráfico com a cor da categoria + '80'; deixa a área mais leve depois que ele nasce
    document.addEventListener('DOMContentLoaded', function () {
        var canvas = document.getElementById('results-chart');
        if (!canvas || !window.MutationObserver) return;
        new MutationObserver(function () { setTimeout(atualizarGrafico, 0); })
            .observe(document.getElementById('results'), { attributes: true, attributeFilter: ['class'] });
    });
})();
