# बसबरिया गाउँपालिका - उपभोक्ता समिति व्यवस्थापन प्रणाली

**Basbariya Rural Municipality Consumer Committee (उपभोक्ता समिति) SOP & Document Generation System**

भवानीपुर, सर्लाही | मधेश प्रदेश | नेपाल

## विशेषताहरू (Features)

- **Login सुरक्षा**: admin / basbariya2083 (localStorage based)
- योजना नाम + आर्थिक वर्ष प्रविष्ट गरेपछि सबै मुख्य फर्महरू क्रमशः उपलब्ध
- **पत्र संख्या**: २०८३/८४ (स्थिर)
- **चलानी नं.**: खाली (editable)
- नेपाल सरकारको Emblem
- पूर्ण रूपमा Responsive (मोबाइल / डेस्कटप)
- Print (🖨️) र Word (.doc) डाउनलोड
- localStorage मा परियोजनाहरू सेभ (offline database जस्तै)
- मुख्य फर्महरू:
  - गठन सूचना (वडा कार्यालयलाई)
  - वडा सिफारिस
  - दर्ता निवेदन (अनुसूची-१)
  - बिधान (अनुसूची-५)
  - सम्झौता (अनुसूची-२)
  - खाता संचालन पत्र
  - कार्यदेश
  - भुक्तानी माग
  - अनुगमन समितिको निर्णय
  - सार्वजनिक परीक्षण (अनुसूची-३)
  - भौतिक/वित्तीय प्रगति प्रतिवेदन (अनुसूची-६)

## स्रोत दस्तावेज

यो प्रणाली निम्न आधिकारिक दस्तावेजहरू अध्ययन गरी बनाइएको हो:

1. सङ्घीय मामिला तथा सामान्य प्रशासन मन्त्रालयको **उपभोक्ता समिति मार्फत योजना तथा कार्यक्रम संचालन सम्बन्धी कार्यसञ्चालन विधि (SOP) २०८२/८३**
2. बसबरिया गाउँपालिकाको **उपभोक्ता समिति गठन, परिचालन तथा व्यवस्थापन सम्बन्धी कार्यविधि २०७४**
3. बसबरिया गाउँपालिकाको **उपभोक्ता समिति दर्ता सम्बन्धी कार्यविधि, २०८३**

## प्रयोग विधि

1. `index.html` खोल्नुहोस् (वा GitHub Pages मा deploy गर्नुहोस्)
2. Login गर्नुहोस् (admin / basbariya2083)
3. योजनाको नाम, आ.व., वडा नं. प्रविष्ट गरी "योजना सिर्जना" क्लिक गर्नुहोस्
4. ट्याबहरूबाट आवश्यक फर्म छान्नुहोस्
5. editable फिल्डहरू (dotted underline) मा क्लिक गरी भर्नुहोस्
6. Print वा Word डाउनलोड गर्नुहोस्

## GitHub मा Upload

```bash
cd basbariya-us-system
git init
git add .
git commit -m "Initial commit: Basbariya US SOP Document System"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/basbariya-us-system.git
git push -u origin main
```

GitHub Pages सक्षम गरेर `https://YOUR_USERNAME.github.io/basbariya-us-system` बाट पहुँच गर्न सकिन्छ।

## प्राविधिक विवरण

- Pure HTML + CSS + Vanilla JS (कुनै framework चाहिँदैन)
- Offline काम गर्छ (CDN font र emblem बाहेक)
- Data: localStorage
- Word export: HTML → .doc (MS Word compatible)

## थप विकासका लागि

- Backend (Node/PHP/Python) + real database (MySQL/PostgreSQL) जोड्न सकिन्छ
- म.ले.प. फाराम नं. २०२ जस्ता थप फर्महरू थप्न सकिन्छ
- PDF export (jsPDF) थप्न सकिन्छ
- Multi-user role based access

---

**बसबरिया गाउँपालिका** | व्यवस्थित र जिम्मेवार प्रशासन  
विकास, समृद्धि र सुशासन
