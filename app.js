// Basbariya Gaunpalika - Consumer Committee Management System
// LocalStorage based "database" + dynamic form generation

const STORAGE_KEY = 'basbariya_us_projects';
const AUTH_KEY = 'basbariya_us_auth';

let currentProject = null;
let currentForm = 'notice';

// ========== AUTH ==========
document.getElementById('loginForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const user = document.getElementById('username').value.trim();
  const pass = document.getElementById('password').value;
  if (user === 'admin' && pass === 'basbariya2083') {
    localStorage.setItem(AUTH_KEY, JSON.stringify({ user, time: Date.now() }));
    showApp();
  } else {
    alert('गलत प्रयोगकर्ता नाम वा पासवर्ड');
  }
});

document.getElementById('logoutBtn').addEventListener('click', () => {
  localStorage.removeItem(AUTH_KEY);
  location.reload();
});

function checkAuth() {
  const auth = localStorage.getItem(AUTH_KEY);
  if (auth) {
    showApp();
  }
}

function showApp() {
  document.getElementById('loginScreen').classList.add('hidden');
  document.getElementById('appScreen').classList.remove('hidden');
  renderProjectList();
}

// ========== PROJECTS ==========
function getProjects() {
  return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
}

function saveProjects(projects) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
}

document.getElementById('createProjectBtn').addEventListener('click', () => {
  const name = document.getElementById('planName').value.trim();
  const year = document.getElementById('fiscalYear').value;
  const ward = document.getElementById('wardNo').value;
  const location = document.getElementById('planLocation').value.trim();
  const cost = document.getElementById('estimatedCost').value || 0;

  if (!name) {
    alert('योजनाको नाम अनिवार्य छ');
    return;
  }

  const project = {
    id: Date.now().toString(),
    name,
    year,
    ward,
    location,
    cost,
    created: new Date().toISOString(),
    members: {
      chair: '', vice: '', secretary: '', treasurer: '',
      members: ['', '', '', '']
    },
    formsData: {}
  };

  const projects = getProjects();
  projects.unshift(project);
  saveProjects(projects);
  openProject(project.id);
});

function renderProjectList() {
  const list = document.getElementById('projectList');
  const projects = getProjects();
  if (projects.length === 0) {
    list.innerHTML = '<p style="color:#777">कुनै योजना छैन। माथिबाट नयाँ सिर्जना गर्नुहोस्।</p>';
    return;
  }
  list.innerHTML = projects.map(p => `
    <div class="project-item" onclick="openProject('${p.id}')">
      <div>
        <strong>${p.name}</strong>
        <div class="meta">आ.व. ${p.year} | वडा ${p.ward} | ${p.location || '-'}</div>
      </div>
      <button class="btn small" onclick="event.stopPropagation(); deleteProject('${p.id}')">मेटाउनुहोस्</button>
    </div>
  `).join('');
}

function openProject(id) {
  const projects = getProjects();
  currentProject = projects.find(p => p.id === id);
  if (!currentProject) return;

  document.getElementById('dashboard').classList.add('hidden');
  document.getElementById('formsPanel').classList.remove('hidden');
  document.getElementById('currentPlanTitle').textContent = `${currentProject.name} (${currentProject.year})`;
  switchForm(currentForm);
}

function deleteProject(id) {
  if (!confirm('यो योजना मेटाउन चाहनुहुन्छ?')) return;
  let projects = getProjects().filter(p => p.id !== id);
  saveProjects(projects);
  renderProjectList();
}

document.getElementById('backToDash').addEventListener('click', () => {
  document.getElementById('formsPanel').classList.add('hidden');
  document.getElementById('dashboard').classList.remove('hidden');
  currentProject = null;
  renderProjectList();
});

// ========== TABS ==========
document.querySelectorAll('.tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    currentForm = tab.dataset.form;
    switchForm(currentForm);
  });
});

function switchForm(formId) {
  const content = document.getElementById('formContent');
  content.innerHTML = generateForm(formId);
  // Make editable fields work
  content.querySelectorAll('.editable').forEach(el => {
    el.contentEditable = true;
  });
}

// ========== FORM GENERATORS ==========
function generateForm(type) {
  if (!currentProject) return '';
  const p = currentProject;
  const today = new Date();
  const bsDate = `२०८३/${String(today.getMonth()+1).padStart(2,'०')}/${String(today.getDate()).padStart(2,'०')}`; // approximate

  const commonHeader = `
    <div class="lh"><div class="lh-main">
      <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/2/23/Emblem_of_Nepal.svg/200px-Emblem_of_Nepal.svg.png" class="lh-emblem" alt="Emblem">
      <div class="lh-center">
        <div class="lh-1">बसबरिया गाउँपालिका</div>
        <div class="lh-2"><span>गाउँ</span> <span>कार्यपालिकाको</span> <span>कार्यालय</span></div>
        <div class="lh-3">भवानीपुर, सर्लाही</div><div class="lh-4">मधेश प्रदेश</div><div class="lh-5">स्था.:-२०७४</div>
      </div><div style="width:145px" class="lh-spacer"></div>
    </div></div>`;
  const meta = `
    <div class="lh-meta"><div>प.सं.- <span class="editable">२०८२।०८३</span><br>च.नं.- <span class="editable"></span></div>
    <div>मिति : <span class="editable">२०८२।११।०४</span></div></div>`;
  switch(type) {
    case 'notice':
      return commonHeader + meta + `
        <div class="letter-subject">विषय: उपभोक्ता समिति गठनका लागि आमभेला सूचना।</div>
        <div class="letter-body">
          <p>श्री वडा अध्यक्ष / वडा कार्यालय,<br>वडा नं. ${p.ward}, बसबरिया गाउँपालिका।</p>
          <p>प्रस्तुत विषयमा यस गाउँपालिकाको आर्थिक वर्ष ${p.year} को स्वीकृत वार्षिक बजेट तथा कार्यक्रम अनुसार <strong>${p.name}</strong> योजना उपभोक्ता समिति मार्फत कार्यान्वयन हुने भएकोले उक्त योजनाबाट प्रत्यक्ष लाभान्वित उपभोक्ताहरूको आमभेलाबाट उपभोक्ता समिति गठन गर्नका लागि देहाय बमोजिम सूचना प्रकाशन गरिएको छ।</p>
          <p><strong>आमभेला सम्बन्धी विवरण:</strong></p>
          <p class="indent">मिति: <span class="editable">....................</span><br>
          समय: <span class="editable">....................</span><br>
          स्थान: <span class="editable">${p.location || 'योजना स्थल'}</span><br>
          विषय: ${p.name} योजनाका लागि उपभोक्ता समिति गठन</p>
          <p>उपभोक्ता समिति गठन गर्दा समावेशी सिद्धान्तका आधारमा कम्तीमा ३३ प्रतिशत महिला सदस्य र अध्यक्ष/कोषाध्यक्ष/सचिव मध्ये कम्तीमा एकजना महिला रहने गरी गर्नु हुन अनुरोध छ।</p>
          <p>यस सम्बन्धमा आवश्यक सहजीकरण गर्नु हुन अनुरोध छ।</p>
        </div>
        <div class="signature-area">
          <div class="sig-block"></div>
          <div class="sig-block">
            <div class="line">प्रमुख प्रशासकीय अधिकृत<br>बसबरिया गाउँपालिका</div>
          </div>
        </div>
      `;

    case 'ward-rec':
      return commonHeader + meta + `
        <div class="letter-subject">विषय: उपभोक्ता समिति गठन तथा दर्ता सिफारिस सम्बन्धमा।</div>
        <div class="letter-body">
          <p>श्रीमान् प्रमुख प्रशासकीय अधिकृतज्यू,<br>बसबरिया गाउँपालिका, भवानीपुर।</p>
          <p>प्रस्तुत विषयमा यस वडा नं. ${p.ward} अन्तर्गत <strong>${p.name}</strong> योजना कार्यान्वयनका लागि मिति <span class="editable">............</span> मा उपभोक्ताहरूको आमभेलाबाट देहाय बमोजिमको उपभोक्ता समिति गठन भएकोले उक्त समितिलाई दर्ता गरी योजना सम्झौता तथा कार्यान्वयन प्रक्रिया अगाडि बढाउन सिफारिस गरिन्छ।</p>
          <table class="table-form">
            <tr><th>पद</th><th>नाम, थर</th><th>सम्पर्क नं.</th></tr>
            <tr><td>अध्यक्ष</td><td><span class="editable">....................</span></td><td><span class="editable">........</span></td></tr>
            <tr><td>उपाध्यक्ष</td><td><span class="editable">....................</span></td><td><span class="editable">........</span></td></tr>
            <tr><td>सचिव</td><td><span class="editable">....................</span></td><td><span class="editable">........</span></td></tr>
            <tr><td>कोषाध्यक्ष</td><td><span class="editable">....................</span></td><td><span class="editable">........</span></td></tr>
            <tr><td>सदस्य</td><td><span class="editable">....................</span></td><td><span class="editable">........</span></td></tr>
            <tr><td>सदस्य</td><td><span class="editable">....................</span></td><td><span class="editable">........</span></td></tr>
            <tr><td>सदस्य</td><td><span class="editable">....................</span></td><td><span class="editable">........</span></td></tr>
          </table>
          <p>समिति गठन गर्दा समावेशी सिद्धान्त पालना गरिएको छ।</p>
        </div>
        <div class="signature-area">
          <div class="sig-block">
            <div class="line">वडा अध्यक्ष<br>वडा नं. ${p.ward}</div>
          </div>
        </div>
      `;

    case 'reg-app':
      return commonHeader + `
        <div style="text-align:center; margin-bottom:20px;">
          <strong>अनुसूची-१</strong><br>
          (कार्यविधिको दफा ३ सँग सम्बन्धित)<br>
          <strong>उपभोक्ता समिति दर्ता निवेदन</strong>
        </div>
        <div class="letter-meta">
          <div>मिति: <span class="editable">${bsDate}</span></div>
        </div>
        <div class="letter-body">
          <p>श्रीमान् प्रमुख प्रशासकीय अधिकृतज्यू,<br>बसबरिया गाउँपालिका, भवानीपुर।</p>
          <p><strong>विषय: उपभोक्ता समिति दर्ता गरी पाऊँ।</strong></p>
          <p>प्रस्तुत विषयमा बसबरिया गाउँपालिकाको आर्थिक वर्ष ${p.year} का लागि स्वीकृत <strong>${p.name}</strong> योजना कार्यान्वयनको लागि मिति <span class="editable">............</span> मा उपभोक्ता समिति गठन गरी समिति दर्ता गर्ने निर्णय भएको हुँदा नियमानुसार उपभोक्ता समिति दर्ताको लागि देहायका कागजात सहित यो निवेदन पेश गरेको छु।</p>
          <p><strong>उपभोक्ता समितिको नाम:</strong> <span class="editable">${p.name} उपभोक्ता समिति</span><br>
          <strong>ठेगाना:</strong> वडा नं. ${p.ward}, ${p.location || 'बसबरिया गाउँपालिका'}<br>
          <strong>अध्यक्षको नाम:</strong> <span class="editable">....................</span><br>
          <strong>सम्पर्क नं.:</strong> <span class="editable">....................</span></p>
          <p><strong>संलग्न कागजातहरू:</strong></p>
          <ol>
            <li>वडा कार्यालयको सिफारिस</li>
            <li>आमभेलाको निर्णय र एक प्रति फोटो</li>
            <li>उपभोक्ता समिति दर्ता गर्ने सम्बन्धमा भएको निर्णय</li>
            <li>कार्य समिति पदाधिकारीहरूको नागरिकताको प्रतिलिपि</li>
            <li>अनुसूची-४ बमोजिमको ढाँचामा दुई प्रति विधान</li>
          </ol>
        </div>
        <div class="signature-area">
          <div class="sig-block">
            <div class="line">निवेदक<br>अध्यक्ष<br>उपभोक्ता समिति</div>
          </div>
        </div>
      `;

    case 'statute':
      return `
        <div style="text-align:center; margin-bottom:20px;">
          <strong>अनुसूची-५</strong><br>
          (कार्यविधिको दफा ३ सँग सम्बन्धित)<br>
          <h3 style="margin-top:10px;">${p.name} उपभोक्ता समितिको विधान</h3>
        </div>
        <div class="letter-body">
          <p><strong>प्रस्तावना:</strong> स्थानीयस्तरमा उपलब्ध श्रम, सीप, स्रोत साधन तथा अवसरहरूलाई अधिकतम परिचालनबाट रोजगारी सिर्जना, सहभागितामूलक योजना तर्जुमा गरी आफ्नो टोल वा बस्तीको समग्र विकास मार्फत गाउँको विकासमा ठोस योगदान पुर्‍याउने उद्देश्यले, यस <strong>${p.name} उपभोक्ता समिति</strong> गठन गरी परिचालन गर्न यो विधान बनाइएको छ।</p>
          
          <p><strong>१. संक्षिप्त नाम र प्रारम्भ:</strong><br>
          (१) यो उपभोक्ता समितिको नाम <span class="editable">${p.name} उपभोक्ता समिति</span> रहनेछ।<br>
          (२) यो विधान आमभेलाबाट तयार भई गाउँ कार्यपालिकाको कार्यालयबाट स्वीकृत भएको मितिदेखि लागू हुनेछ।</p>

          <p><strong>२. परिभाषा:</strong> विषय वा प्रसङ्गले अर्को अर्थ नलागेमा यस विधानमा,<br>
          (क) "समिति" भन्नाले ${p.name} उपभोक्ता समितिलाई सम्झनु पर्छ।</p>

          <p><strong>३. संगठित संस्था हुने:</strong><br>
          (१) यो समिति संगठित संस्था हुनेछ।<br>
          (२) समितिको आफ्नै छुट्टै छाप हुनेछ साथै समितिले व्यक्ति सरह आफ्नो नामबाट कार्य गर्न सक्नेछ।</p>

          <p><strong>४. उपभोक्ता समितिका उद्देश्यहरू:</strong><br>
          (क) स्थानीय स्रोत साधनको अधिकतम परिचालन गरी कम लागतमा अधिकतम उपलब्धि हासिल गराउने,<br>
          (ख) आयोजनाको कार्यान्वयन र प्राप्त प्रतिफलसम्म लाभग्राहीहरूको समतामूलक पहुँच स्थापित गर्ने।</p>

          <p><strong>५. उपभोक्ता समितिको काम, कर्तव्य र अधिकार:</strong><br>
          (क) सम्झौता बमोजिमको काम तोकिएको परिणाम, गुणस्तर, समय र लागतमा सम्पादन गर्ने,<br>
          (ख) उपभोक्ताहरूलाई कार्यालयबाट प्राप्त सूचना तथा मार्गदर्शनको जानकारी गराउने,<br>
          (ग) वातावरण सन्तुलन कायम गर्दै नियमित मर्मत सम्भार मार्फत आयोजनाको दिगो व्यवस्थापन गर्ने।</p>

          <p><strong>६. खाता सञ्चालन:</strong><br>
          (१) उपभोक्ता समितिको खाता राष्ट्रिय बाणिज्य बैंकमा खोलिनेछ।<br>
          (२) समितिको खाता अध्यक्ष, सचिव र कोषाध्यक्ष गरी तीन जनाको संयुक्त दस्तखतबाट सञ्चालन हुनेछ। खाता सञ्चालकहरू मध्ये कम्तीमा एक जना महिला हुनेछ।</p>

          <p><strong>७. विविध:</strong> यो विधान प्रचलित ऐन, नियमहरूसँग बाझिएमा बाझिएको हदसम्म स्वतः खारेज हुनेछ।</p>
        </div>
        <div class="signature-area">
          <div class="sig-block"><div class="line">अध्यक्ष</div></div>
          <div class="sig-block"><div class="line">सचिव</div></div>
          <div class="sig-block"><div class="line">कोषाध्यक्ष</div></div>
        </div>
      `;

    case 'agreement':
      return commonHeader + `
        <div style="text-align:center; margin-bottom:16px;">
          <strong>अनुसूची-२</strong><br>
          <strong>योजना सम्झौता फाराम</strong>
        </div>
        <div class="letter-body">
          <p><strong>१. सम्झौता गर्ने पक्ष र आयोजना:</strong></p>
          <p><strong>क) उपभोक्ता समितिको विवरण:</strong><br>
          नाम: <span class="editable">${p.name} उपभोक्ता समिति</span><br>
          ठेगाना: वडा नं. ${p.ward}, ${p.location || 'बसबरिया'}</p>
          
          <p><strong>ख) आयोजनाको विवरण:</strong><br>
          नाम: ${p.name}<br>
          आयोजना स्थल: <span class="editable">${p.location || '........'}</span><br>
          उद्देश्य: <span class="editable">स्थानीय पूर्वाधार विकास</span><br>
          आयोजना सुरु हुने मिति: <span class="editable">........</span></p>

          <p><strong>२. आयोजनाको लागत सम्बन्धी विवरण:</strong><br>
          क) लागत अनुमान रु. <span class="editable">${p.cost || '........'}</span><br>
          ख) लागत व्यहोर्ने स्रोतहरू:<br>
          &nbsp;&nbsp;१. कार्यालय: <span class="editable">........</span><br>
          &nbsp;&nbsp;२. उपभोक्ता समिति (जनश्रमदान/नगद): <span class="editable">........</span> (कम्तीमा १०%)</p>

          <p><strong>सम्झौताका शर्तहरू (संक्षेप):</strong></p>
          <ol>
            <li>आयोजना मिति <span class="editable">........</span> देखि सुरु गरी मिति <span class="editable">........</span> सम्ममा पूरा गर्नु पर्नेछ।</li>
            <li>प्राप्त रकम तथा निर्माण सामग्री सम्बन्धित आयोजनाको उद्देश्यका लागि मात्र प्रयोग गर्नुपर्नेछ।</li>
            <li>उपभोक्ता समितिले प्राविधिकको राय, परामर्श एवं निर्देशन अनुरूप काम गर्नु पर्नेछ।</li>
            <li>काम सम्पन्न भएपछि सार्वजनिक परीक्षण गरी अन्तिम भुक्तानीको लागि आवश्यक कागजात पेश गर्नु पर्नेछ।</li>
            <li>यसमा उल्लेख नभएका कुराहरू प्रचलित कानून बमोजिम हुनेछ।</li>
          </ol>
        </div>
        <div class="signature-area">
          <div class="sig-block">
            <div class="line">उपभोक्ता समितिको तर्फबाट<br>अध्यक्ष</div>
          </div>
          <div class="sig-block">
            <div class="line">कार्यालयको तर्फबाट<br>प्रमुख प्रशासकीय अधिकृत</div>
          </div>
        </div>
      `;

    case 'account':
      return commonHeader + meta + `
        <div class="letter-subject">विषय: उपभोक्ता समिति बैंक खाता सञ्चालन सम्बन्धमा।</div>
        <div class="letter-body">
          <p>श्रीमान् शाखा प्रबन्धकज्यू,<br><span class="editable">राष्ट्रिय बाणिज्य बैंक / ...... बैंक</span>, भवानीपुर।</p>
          <p>प्रस्तुत विषयमा यस गाउँपालिकाको आर्थिक वर्ष ${p.year} अन्तर्गत <strong>${p.name}</strong> योजना कार्यान्वयनका लागि गठन भएको उपभोक्ता समितिको बैंक खाता सञ्चालन गर्न देहाय बमोजिमका पदाधिकारीहरूको संयुक्त दस्तखतबाट खाता खोली सञ्चालन गरिदिनु हुन अनुरोध छ।</p>
          <table class="table-form">
            <tr><th>क्र.सं.</th><th>पद</th><th>नाम, थर</th><th>नागरिकता नं.</th><th>हस्ताक्षर</th></tr>
            <tr><td>१</td><td>अध्यक्ष</td><td><span class="editable">........</span></td><td><span class="editable">........</span></td><td></td></tr>
            <tr><td>२</td><td>सचिव</td><td><span class="editable">........</span></td><td><span class="editable">........</span></td><td></td></tr>
            <tr><td>३</td><td>कोषाध्यक्ष</td><td><span class="editable">........</span></td><td><span class="editable">........</span></td><td></td></tr>
          </table>
          <p>खाता सञ्चालकहरू मध्ये कम्तीमा एकजना महिला हुनु पर्ने व्यवस्था अनुसार <span class="editable">........</span> महिला पदाधिकारी रहनु भएको छ।</p>
        </div>
        <div class="signature-area">
          <div class="sig-block">
            <div class="line">प्रमुख प्रशासकीय अधिकृत</div>
          </div>
        </div>
      `;

    case 'work-order':
      return commonHeader + meta + `
        <div class="letter-subject">विषय: कार्यदेश सम्बन्धमा।</div>
        <div class="letter-body">
          <p>श्री अध्यक्षज्यू,<br><strong>${p.name} उपभोक्ता समिति</strong>, वडा नं. ${p.ward}।</p>
          <p>प्रस्तुत विषयमा यस गाउँपालिका र तपाईंको समितिबीच मिति <span class="editable">........</span> मा भएको सम्झौता बमोजिम <strong>${p.name}</strong> योजनाको कार्यान्वयनका लागि यो कार्यदेश दिइएको छ।</p>
          <p><strong>योजना विवरण:</strong><br>
          कुल लागत अनुमान: रु. <span class="editable">${p.cost || '........'}</span><br>
          कार्यालय अनुदान: रु. <span class="editable">........</span><br>
          उपभोक्ता सहभागिता: रु. <span class="editable">........</span> (न्यूनतम १०%)<br>
          कार्य सुरु मिति: <span class="editable">........</span><br>
          कार्य सम्पन्न गर्नुपर्ने मिति: <span class="editable">........</span></p>
          <p>सम्झौताका शर्तहरू, लागत अनुमान, ड्रइङ/डिजाइन र प्राविधिक निर्देशन अनुसार काम सम्पन्न गर्नु हुन अनुरोध छ। भारी मेसिन प्रयोग गर्न नपाउने व्यवस्था पालना गर्नु पर्नेछ।</p>
        </div>
        <div class="signature-area">
          <div class="sig-block">
            <div class="line">प्रमुख प्रशासकीय अधिकृत</div>
          </div>
        </div>
      `;

    case 'payment':
      return commonHeader + meta + `
        <div class="letter-subject">विषय: भुक्तानी माग सम्बन्धमा।</div>
        <div class="letter-body">
          <p>श्रीमान् प्रमुख प्रशासकीय अधिकृतज्यू,<br>बसबरिया गाउँपालिका।</p>
          <p>प्रस्तुत विषयमा यस समितिले सम्झौता बमोजिम <strong>${p.name}</strong> योजनाको <span class="editable">प्रथम / दोस्रो / अन्तिम</span> किस्ताको काम सम्पन्न भएकोले देहाय बमोजिम भुक्तानी उपलब्ध गराइदिनु हुन अनुरोध छ।</p>
          <p><strong>माग गरिएको रकम:</strong> रु. <span class="editable">........</span><br>
          <strong>कामको प्रकृति:</strong> <span class="editable">........</span></p>
          <p><strong>संलग्न कागजातहरू:</strong></p>
          <ul>
            <li>समितिको बैठकको माइनुट (काम सम्पन्न भएको)</li>
            <li>प्राविधिक मूल्यांकन / नापी किताब</li>
            <li>बिल भरपाई तथा खर्च विवरण</li>
            <li>अनुगमन प्रतिवेदन / सिफारिस</li>
            <li>सार्वजनिक परीक्षण प्रतिवेदन (अन्तिम किस्ताको हकमा)</li>
            <li>कार्य सम्पन्न प्रतिवेदन</li>
            <li>वडा कार्यालयको सिफारिस</li>
          </ul>
        </div>
        <div class="signature-area">
          <div class="sig-block">
            <div class="line">अध्यक्ष<br>${p.name} उपभोक्ता समिति</div>
          </div>
        </div>
      `;

    case 'monitoring':
      return commonHeader + `
        <div style="text-align:center; margin-bottom:16px;">
          <strong>अनुगमन समितिको निर्णय</strong>
        </div>
        <div class="letter-body">
          <p>आज मिति <span class="editable">${bsDate}</span> गते बसेको <strong>${p.name}</strong> योजनाको अनुगमन समितिको बैठकमा तपसिल बमोजिमको उपस्थितिमा निर्णय गरियो।</p>
          <p><strong>उपस्थिति:</strong></p>
          <table class="table-form">
            <tr><th>क्र.सं.</th><th>नाम, थर</th><th>पद</th><th>हस्ताक्षर</th></tr>
            <tr><td>१</td><td><span class="editable">........</span></td><td>संयोजक</td><td></td></tr>
            <tr><td>२</td><td><span class="editable">........</span></td><td>सदस्य</td><td></td></tr>
            <tr><td>३</td><td><span class="editable">........</span></td><td>सदस्य</td><td></td></tr>
          </table>
          <p><strong>निर्णयहरू:</strong></p>
          <ol>
            <li>योजनाको कार्यान्वयन तालिका अनुसार काम भइरहेको / नभएको यकीन गरियो।</li>
            <li>गुणस्तर, परिमाण र समयतालिका अनुसार काम भएको देखिएकोले भुक्तानीका लागि सिफारिस गर्ने निर्णय गरियो।</li>
            <li>देखिएका समस्याहरू: <span class="editable">....................</span></li>
            <li>सुझाव: <span class="editable">....................</span></li>
          </ol>
        </div>
        <div class="signature-area">
          <div class="sig-block"><div class="line">संयोजक</div></div>
          <div class="sig-block"><div class="line">सदस्य</div></div>
          <div class="sig-block"><div class="line">सदस्य</div></div>
        </div>
      `;

    case 'public-audit':
      return commonHeader + `
        <div style="text-align:center; margin-bottom:16px;">
          <strong>अनुसूची-३</strong><br>
          <strong>सार्वजनिक परीक्षण फाराम</strong>
        </div>
        <div class="letter-body">
          <p><strong>१. आयोजनाको नाम:</strong> ${p.name}<br>
          <strong>स्थल:</strong> वडा नं. ${p.ward}, ${p.location || '........'}<br>
          <strong>लागत अनुमान:</strong> रु. <span class="editable">${p.cost || '........'}</span><br>
          <strong>सुरु मिति:</strong> <span class="editable">........</span> &nbsp; <strong>सम्पन्न मिति:</strong> <span class="editable">........</span></p>
          
          <p><strong>२. उपभोक्ता समिति:</strong> <span class="editable">${p.name} उपभोक्ता समिति</span><br>
          अध्यक्ष: <span class="editable">........</span> &nbsp; सदस्य संख्या: <span class="editable">....</span> (महिला: <span class="editable">..</span>)</p>

          <p><strong>३. आम्दानी खर्चको विवरण:</strong></p>
          <table class="table-form">
            <tr><th colspan="2">आम्दानी</th><th colspan="2">खर्च</th></tr>
            <tr><th>विवरण</th><th>रकम रु.</th><th>विवरण</th><th>रकम रु.</th></tr>
            <tr><td>प्रथम किस्ता</td><td><span class="editable">....</span></td><td>ज्याला</td><td><span class="editable">....</span></td></tr>
            <tr><td>दोस्रो किस्ता</td><td><span class="editable">....</span></td><td>निर्माण सामग्री</td><td><span class="editable">....</span></td></tr>
            <tr><td>तेस्रो किस्ता</td><td><span class="editable">....</span></td><td>ढुवानी / भाडा</td><td><span class="editable">....</span></td></tr>
            <tr><td>जनश्रमदान</td><td><span class="editable">....</span></td><td>व्यवस्थापन खर्च</td><td><span class="editable">....</span></td></tr>
            <tr><td><strong>जम्मा</strong></td><td><span class="editable">....</span></td><td><strong>जम्मा</strong></td><td><span class="editable">....</span></td></tr>
          </table>
          <p>उपर्युक्त अनुसारको आम्दानी तथा खर्च विवरण यथार्थ हो। उपभोक्ताहरूको प्रत्यक्ष सहभागितामा आयोजना कार्यान्वयन गरिएको छ।</p>
        </div>
        <div class="signature-area">
          <div class="sig-block"><div class="line">कोषाध्यक्ष</div></div>
          <div class="sig-block"><div class="line">सचिव</div></div>
          <div class="sig-block"><div class="line">अध्यक्ष</div></div>
        </div>
      `;

    case 'progress':
      return commonHeader + `
        <div style="text-align:center; margin-bottom:16px;">
          <strong>अनुसूची-६</strong><br>
          <strong>उपभोक्ता समितिको भौतिक तथा वित्तीय प्रगति प्रतिवेदन</strong>
        </div>
        <div class="letter-body">
          <p><strong>१. आयोजनाको विवरण</strong><br>
          नाम: ${p.name}<br>
          वडा नं.: ${p.ward} &nbsp; टोल/बस्ती: ${p.location || '........'}<br>
          अध्यक्ष: <span class="editable">........</span> &nbsp; सचिव: <span class="editable">........</span></p>

          <p><strong>२. आयोजनाको लागत:</strong><br>
          प्राप्त अनुदान रु. <span class="editable">........</span><br>
          जनसहभागिता रु. <span class="editable">........</span><br>
          जम्मा रु. <span class="editable">${p.cost || '........'}</span></p>

          <p><strong>३. हालसम्मको खर्च रु.</strong> <span class="editable">........</span><br>
          क) कार्यालयबाट प्राप्त रकम रु. <span class="editable">........</span><br>
          ख) जनसहभागिताबाट व्यहोरिएको खर्च रु. <span class="editable">........</span></p>

          <p><strong>४. प्राविधिक प्रतिवेदन बमोजिम मूल्यांकन रकम रु.</strong> <span class="editable">........</span></p>
          <p><strong>५. हाल माग गरेको किस्ता रकम रु.</strong> <span class="editable">........</span></p>
          <p><strong>६. मुख्य समस्याहरू:</strong> <span class="editable">....................</span></p>
          <p><strong>७. समाधानका उपायहरू:</strong> <span class="editable">....................</span></p>
        </div>
        <div class="signature-area">
          <div class="sig-block"><div class="line">तयार गर्ने</div></div>
          <div class="sig-block"><div class="line">सचिव</div></div>
          <div class="sig-block"><div class="line">कोषाध्यक्ष</div></div>
          <div class="sig-block"><div class="line">अध्यक्ष</div></div>
        </div>
      `;


    case 'tippani-final':
      return commonHeader + meta + `
        <div class="letter-subject" style="text-align:center">विषय : अन्तिम बिल भुक्तानी निकासा बारे ।</div>
        <div class="letter-body"><p>श्रीमान्</p>
        <p>आ.व. <span class="editable">२०८३/८४</span> को बसबरिया गाउँपालिकाबाट स्वीकृत <span class="editable">गा.पा. स्तरीय/उपाध्यक्ष स्तरीय/ ... नं. स्तरीय</span> योजना अन्तर्गत वडा नं. <span class="editable">${p.ward}</span> मा <span class="editable">${p.name}</span> कार्यको लागि रु. <span class="editable">${p.cost||'............................'}</span>।- ल.ई. तयार भइ यस कार्यालय र निर्माण व्यवसायी बिच सम्झौता भई मिति <span class="editable">..................</span> गते सम्म कार्य सम्पन्न गर्ने गरि कायदिश दिएको देखिन्छ, हाल प्राविधिक मूल्यांकन मिति <span class="editable">....................</span> गते पेश हुन आएकोले उक्त बिल मध्ये निम्नानुसार कर कट्टा गरि बाँकी रकम प्राविधिक मूल्यांकन बमोजिम रु. <span class="editable">.............................</span> तथा अनुगमन समितिहरुको प्रतिवेदन र निर्माण व्यवसायीको निकासा माग निवेदन तथा तोकादेश बमोजिम निर्माण व्यवसायीको नाममा रहेको खातामा रकम भुक्तानीको लागि निर्णायार्थ यो टिप्पणी पेश गरेको छु ।</p>
        <table class="table-form"><tr><th>विवरण</th><th>रकम रु.</th></tr>
        <tr><td>प्राविधिक मूल्यांकन रकम</td><td><span class="editable">........</span></td></tr>
        <tr><td>कट्टा: कर / धरौटी / अन्य</td><td><span class="editable">........</span></td></tr>
        <tr><td><strong>भुक्तानी दिने बाँकी रकम</strong></td><td><span class="editable">........</span></td></tr></table></div>
        <div class="signature-area"><div class="sig-block"><div class="line">पेश गर्ने</div></div><div class="sig-block"><div class="line">सिफारिस गर्ने</div></div><div class="sig-block"><div class="line">स्वीकृत गर्ने</div></div></div>`;

    case 'gathan-patra':
      return commonHeader + meta + `
        <div class="letter-body"><p>श्री वडा समितिको कार्यालय<br>बसबरिया वडा नं. <span class="editable">२ र ३</span></p></div>
        <div class="letter-subject" style="text-align:center">विषय: उपभोक्ता समिति गठन गरी जानकारी पठाउने सम्बन्धमा ।</div>
        <div class="letter-body">
        <p>उपरोक्त सम्बन्धमा आ.व. <span class="editable">${p.year}</span> को <span class="editable">संघीय सशर्त अनुदान / पालिका स्तरीय / उपाध्यक्ष स्तरीय / ...... नं. वडा स्तरीय</span> बाट स्वीकृत वार्षिक कार्यक्रम अनुसार <span class="editable">${p.name}</span> निर्माणको लागि रु. <span class="editable">${p.cost||'..............'}</span> विनियोजन भएकोमा प्राविधिकले तयार गरेको लागत इस्टिमेटको आधारमा उक्त कार्य संचालन गर्नको लागि यस बसबरिया गाउँपालिकाले स्वीकृत गरेको “स्थानीय तहको उपभोक्ता समिति गठन, परिचालन तथा व्यवस्थापन सम्बन्धि कार्यविधि २०७४” को परिच्छेद-२ तथा उपभोक्ता समिति दर्ता सम्बन्धी कार्यविधि, २०८३ बमोजिम यो पत्रको मितिले ७ (सात) दिन भित्र उपभोक्ता समिति गठन गरी सो को जानकारी गाउँ कार्यपालिकाको कार्यालयमा पठाइदिनु हुन अनुरोध गरिन्छ ।</p>
        <p style="margin-top:30px"><strong>बोधार्थ:</strong><br>श्री गाउँ कार्यपालिकाका सदस्यहरु, गाउँ कार्यपालिकाको कार्यालय ।<br>श्री सूचना प्रविधि शाखा, वेबसाइटमा अपलोड गरीदिनु हुन ।</p></div>
        <div class="signature-area"><div></div><div class="sig-block"><div class="line">प्रमुख प्रशासकीय अधिकृत</div></div></div>`;

    default:
      return '<p>फर्म लोड हुँदैछ...</p>';
  }
}

// ========== PRINT & DOWNLOAD ==========
document.getElementById('printBtn').addEventListener('click', () => {
  window.print();
});

document.getElementById('downloadDocBtn').addEventListener('click', () => {
  const content = document.getElementById('formContent').innerHTML;
  const header = `
    <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
    <head><meta charset='utf-8'><title>Document</title>
    <style>
      body { font-family: 'Noto Sans Devanagari', Arial, sans-serif; font-size: 14pt; line-height: 1.6; }
      table { border-collapse: collapse; width: 100%; }
      th, td { border: 1px solid #000; padding: 6px; }
      .letter-header { text-align: center; }
    </style>
    </head><body>`;
  const footer = '</body></html>';
  const blob = new Blob(['\ufeff', header + content + footer], { type: 'application/msword' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${currentProject?.name || 'document'}_${currentForm}.doc`;
  a.click();
  URL.revokeObjectURL(url);
});

document.getElementById('saveFormBtn').addEventListener('click', () => {
  if (!currentProject) return;
  // Save current form HTML content (simple)
  const projects = getProjects();
  const idx = projects.findIndex(p => p.id === currentProject.id);
  if (idx >= 0) {
    projects[idx].formsData = projects[idx].formsData || {};
    projects[idx].formsData[currentForm] = document.getElementById('formContent').innerHTML;
    saveProjects(projects);
    currentProject = projects[idx];
    alert('फर्म सेभ भयो (localStorage मा)');
  }
});

// Init
checkAuth();
