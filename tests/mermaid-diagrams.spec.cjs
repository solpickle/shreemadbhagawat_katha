const { test, expect } = require('@playwright/test');
const fs = require('node:fs');
const path = require('node:path');
const { diagrams: registryDiagrams } = require('../mermaid-diagram-registry.cjs');

const articles = [
  { path: '/articles/chotushloki-bhagavat.html', key: 'chotushloki-four-teachings', nodes: 9, edges: 8, labels: ['চতুঃশ্লোকী ভাগবত', 'পরমসত্য — ২.৯.৩৩', 'মায়াতত্ত্ব — ২.৯.৩৪', 'ভগবানের স্বরূপ — ২.৯.৩৫', 'তত্ত্বানুসন্ধান — ২.৯.৩৬', 'সৃষ্টির পূর্বে, বর্তমানে ও প্রলয়ের পরেও ভগবান', 'পরমসত্য থেকে বিচ্ছিন্নভাবে বস্তুর উপলব্ধি', 'সকলের মধ্যে থেকেও সকলের অতীত', 'অন্বয় ও ব্যতিরেকের মাধ্যমে সত্যের অনুসন্ধান'], tones: { 'চতুঃশ্লোকী ভাগবত': 'saffron', 'পরমসত্য — ২.৯.৩৩': 'saffron', 'সৃষ্টির পূর্বে, বর্তমানে ও প্রলয়ের পরেও ভগবান': 'saffron', 'মায়াতত্ত্ব — ২.৯.৩৪': 'blue', 'পরমসত্য থেকে বিচ্ছিন্নভাবে বস্তুর উপলব্ধি': 'blue', 'ভগবানের স্বরূপ — ২.৯.৩৫': 'blue', 'সকলের মধ্যে থেকেও সকলের অতীত': 'blue', 'তত্ত্বানুসন্ধান — ২.৯.৩৬': 'sage', 'অন্বয় ও ব্যতিরেকের মাধ্যমে সত্যের অনুসন্ধান': 'sage' } },
  { path: '/articles/kapila-devohuti-mind-bhakti.html', key: 'kapila-mind-orientations', nodes: 7, edges: 6, labels: ['মানুষের মন', 'জড়বিষয়মুখী মন', 'ভগবন্মুখী মন', 'জড়গুণে আসক্তি', 'সংসারবন্ধন', 'পরমপুরুষে আসক্তি ও ভক্তি', 'মুক্তির পথ'], tones: { 'মানুষের মন': 'blue', 'জড়বিষয়মুখী মন': 'stone', 'জড়গুণে আসক্তি': 'stone', 'সংসারবন্ধন': 'saffron', 'ভগবন্মুখী মন': 'sage', 'পরমপুরুষে আসক্তি ও ভক্তি': 'rose', 'মুক্তির পথ': 'sage' } },
  { path: '/articles/shikha-porbo-5-bharata-maharaj.html', key: 'bharata-three-births', nodes: 10, edges: 9, labels: ['প্রথম জন্ম — ভরত মহারাজ', 'রাজ্যত্যাগ ও ভগবদ্ভজন', 'অসহায় হরিণশিশুর প্রতি করুণা', 'অতিরিক্ত মমতা ও আসক্তি', 'মৃত্যুকালে হরিণচিন্তা', 'দ্বিতীয় জন্ম — হরিণ', 'পূর্বজন্মের স্মৃতি ও অনুশোচনা', 'তৃতীয় জন্ম — জড়ভরত', 'অনাসক্ত জীবন ও আত্মোপলব্ধি', 'রাজা রহূগণকে আত্মতত্ত্বের উপদেশ'], tones: { 'প্রথম জন্ম — ভরত মহারাজ': 'saffron', 'রাজ্যত্যাগ ও ভগবদ্ভজন': 'rose', 'অসহায় হরিণশিশুর প্রতি করুণা': 'stone', 'অতিরিক্ত মমতা ও আসক্তি': 'stone', 'মৃত্যুকালে হরিণচিন্তা': 'stone', 'দ্বিতীয় জন্ম — হরিণ': 'blue', 'পূর্বজন্মের স্মৃতি ও অনুশোচনা': 'blue', 'তৃতীয় জন্ম — জড়ভরত': 'sage', 'অনাসক্ত জীবন ও আত্মোপলব্ধি': 'sage', 'রাজা রহূগণকে আত্মতত্ত্বের উপদেশ': 'blue' } }
];

const timelineDiagrams = registryDiagrams.filter(diagram => diagram.destinationPage === 'page-3');
const introductionDiagrams = registryDiagrams.filter(diagram => diagram.destinationPage === 'page-0');
const conversationDiagrams = registryDiagrams.filter(diagram => diagram.destinationPage === 'page-2');
const timelineWidths = [320, 360, 390, 430, 768, 1280, 1440];
const captureStepEightScreenshots = process.env.MERMAID_REVIEW_SCREENSHOTS === '1';
articles.push(
  { path: '/articles/krishna-vishnu-tattva.html', key: 'three-purusha-functions', nodes: 7, edges: 6, labels: ['ভগবানের তিন পুরুষাবতার', 'কারণোদকশায়ী মহাবিষ্ণু', 'গর্ভোদকশায়ী বিষ্ণু', 'ক্ষীরোদকশায়ী বিষ্ণু', 'অসংখ্য ব্রহ্মাণ্ডের প্রকাশ', 'প্রতিটি ব্রহ্মাণ্ডে প্রবেশ ও ব্রহ্মার আবির্ভাব', 'সকল জীবের হৃদয়ে পরমাত্মা'], tones: { 'ভগবানের তিন পুরুষাবতার': 'saffron', 'কারণোদকশায়ী মহাবিষ্ণু': 'saffron', 'গর্ভোদকশায়ী বিষ্ণু': 'saffron', 'ক্ষীরোদকশায়ী বিষ্ণু': 'saffron', 'অসংখ্য ব্রহ্মাণ্ডের প্রকাশ': 'blue', 'প্রতিটি ব্রহ্মাণ্ডে প্রবেশ ও ব্রহ্মার আবির্ভাব': 'blue', 'সকল জীবের হৃদয়ে পরমাত্মা': 'blue' } },
  { path: '/articles/brahma-shiva-shakti-tattva.html', key: 'shiva-tattva-milk-curd-analogy', nodes: 8, edges: 8, labels: ['ব্রহ্মসংহিতার দুধ ও দইয়ের উপমা', 'উপমার দিক', 'তাত্ত্বিক দিক', 'দুধ', 'দই', 'গোবিন্দ', 'শম্ভু — শিবতত্ত্ব', 'উৎসের সঙ্গে সম্পর্ক, অথচ স্বরূপ ও কার্যে বিশেষত্ব'], edgeLabels: ['বিশেষ প্রক্রিয়ায়', 'বিশেষ কার্যের জন্য'], tones: { 'ব্রহ্মসংহিতার দুধ ও দইয়ের উপমা': 'blue', 'উপমার দিক': 'stone', 'তাত্ত্বিক দিক': 'blue', 'দুধ': 'saffron', 'দই': 'blue', 'গোবিন্দ': 'saffron', 'শম্ভু — শিবতত্ত্ব': 'sage', 'উৎসের সঙ্গে সম্পর্ক, অথচ স্বরূপ ও কার্যে বিশেষত্ব': 'blue' } },
  { path: '/articles/krishna-shakti-tattva.html', key: 'jiva-bondage-and-bhakti', nodes: 9, edges: 8, labels: ['জীবাত্মা — তটস্থা শক্তি', 'কৃষ্ণবিমুখতা', 'মায়ার প্রভাব', 'জড়দেহে আত্মবুদ্ধি ও আসক্তি', 'সংসারবন্ধন', 'সাধুসঙ্গ ও গুরুকৃপা', 'শ্রবণ ও কীর্তন', 'ভক্তি ও ভগবৎশরণাগতি', 'মায়াবন্ধন অতিক্রম'], tones: { 'জীবাত্মা — তটস্থা শক্তি': 'blue', 'কৃষ্ণবিমুখতা': 'stone', 'মায়ার প্রভাব': 'stone', 'জড়দেহে আত্মবুদ্ধি ও আসক্তি': 'stone', 'সংসারবন্ধন': 'stone', 'সাধুসঙ্গ ও গুরুকৃপা': 'sage', 'শ্রবণ ও কীর্তন': 'rose', 'ভক্তি ও ভগবৎশরণাগতি': 'rose', 'মায়াবন্ধন অতিক্রম': 'sage' } }
);
articles.push(
  { path: '/articles/puranjan-upakhyan.html', key: 'puranjana-sense-attachment-bondage', nodes: 6, edges: 5, labels: ['পুরঞ্জন — জীবাত্মা', 'দেহ ও ইন্দ্রিয়ের মাধ্যমে জগতের অভিজ্ঞতা', 'ইন্দ্রিয়সুখে আসক্তি', 'দেহকেই নিজের প্রকৃত পরিচয় মনে করা', 'আত্মস্বরূপ ও নিত্যবন্ধুকে বিস্মরণ', 'কর্মবন্ধন ও পুনর্জন্ম'], tones: { 'পুরঞ্জন — জীবাত্মা': 'saffron', 'দেহ ও ইন্দ্রিয়ের মাধ্যমে জগতের অভিজ্ঞতা': 'blue', 'ইন্দ্রিয়সুখে আসক্তি': 'stone', 'দেহকেই নিজের প্রকৃত পরিচয় মনে করা': 'stone', 'আত্মস্বরূপ ও নিত্যবন্ধুকে বিস্মরণ': 'stone', 'কর্মবন্ধন ও পুনর্জন্ম': 'stone' } },
  { path: '/articles/dhruva-bhakti-journey.html', key: 'dhruva-desire-to-devotion', nodes: 6, edges: 5, labels: ['সকাম ভক্তির সূচনা — জাগতিক প্রাপ্তির আকাঙ্ক্ষা', 'গুরুর আশ্রয় ও নির্দেশ', 'আন্তরিক ভগবৎসাধনা', 'ভগবানের দর্শন ও মহিমার উপলব্ধি', 'পূর্বের কামনার তুচ্ছতা উপলব্ধি', 'ভগবৎপ্রাপ্তিকেই পরম সম্পদ মনে করা'], tones: { 'সকাম ভক্তির সূচনা — জাগতিক প্রাপ্তির আকাঙ্ক্ষা': 'stone', 'গুরুর আশ্রয় ও নির্দেশ': 'sage', 'আন্তরিক ভগবৎসাধনা': 'rose', 'ভগবানের দর্শন ও মহিমার উপলব্ধি': 'saffron', 'পূর্বের কামনার তুচ্ছতা উপলব্ধি': 'blue', 'ভগবৎপ্রাপ্তিকেই পরম সম্পদ মনে করা': 'rose' } },
  { path: '/articles/shikha-porbo-8-ambarisha-durvasa.html', key: 'ambarisha-durvasa-two-responses', nodes: 12, edges: 12, labels: ['একটি প্রতিকূল পরিস্থিতি — একাদশী ও দ্বাদশীর ব্রতসংকট', 'দুর্বাসা মুনি', 'অম্বরীষ মহারাজ', 'ব্যক্তিগত অপমানবোধ', 'ক্রোধ ও প্রতিশোধস্পৃহা', 'আক্রমণ ও নিজের কর্মের সংকট', 'ভুল উপলব্ধি ও ক্ষমাপ্রার্থনা', 'ভগবৎনির্ভরতা ও আত্মসংযম', 'প্রতিশোধ থেকে বিরত থাকা', 'দুর্বাসার মঙ্গলের জন্য প্রার্থনা', 'ক্ষমা ও অতিথিসেবা', 'সংঘাতের অবসান ও পুনর্মিলন'], tones: { 'একটি প্রতিকূল পরিস্থিতি — একাদশী ও দ্বাদশীর ব্রতসংকট': 'blue', 'দুর্বাসা মুনি': 'stone', 'অম্বরীষ মহারাজ': 'saffron', 'ব্যক্তিগত অপমানবোধ': 'stone', 'ক্রোধ ও প্রতিশোধস্পৃহা': 'stone', 'আক্রমণ ও নিজের কর্মের সংকট': 'stone', 'ভুল উপলব্ধি ও ক্ষমাপ্রার্থনা': 'sage', 'ভগবৎনির্ভরতা ও আত্মসংযম': 'sage', 'প্রতিশোধ থেকে বিরত থাকা': 'sage', 'দুর্বাসার মঙ্গলের জন্য প্রার্থনা': 'rose', 'ক্ষমা ও অতিথিসেবা': 'rose', 'সংঘাতের অবসান ও পুনর্মিলন': 'sage' } }
);
articles.push(
  { path: '/articles/uddhava-gita-path.html', key: 'uddhava-jnana-vairagya-bhakti', nodes: 6, edges: 9, edgeLabels: ['জ্ঞান প্রকাশিত হয়', 'বৈরাগ্য প্রকাশিত হয়'], labels: ['শ্রীকৃষ্ণের উপদেশ — উদ্ধবগীতা', 'জ্ঞান — আত্মস্বরূপের উপলব্ধি', 'বৈরাগ্য — জড়বিষয়ে অনাসক্তি', 'ভক্তি — ভগবানের প্রতি প্রেমময় সেবা', 'ভগবৎকেন্দ্রিক জীবন', 'ভগবানের প্রতি আত্মনিবেদন'], tones: { 'শ্রীকৃষ্ণের উপদেশ — উদ্ধবগীতা': 'saffron', 'জ্ঞান — আত্মস্বরূপের উপলব্ধি': 'blue', 'বৈরাগ্য — জড়বিষয়ে অনাসক্তি': 'sage', 'ভক্তি — ভগবানের প্রতি প্রেমময় সেবা': 'rose', 'ভগবৎকেন্দ্রিক জীবন': 'rose', 'ভগবানের প্রতি আত্মনিবেদন': 'sage' } },
  { path: '/articles/radha-mahaprabhu-prema-tattva.html', key: 'radha-prema-mahabhava', nodes: 9, edges: 8, edgeLabels: ['রাধারাণীতে অনন্য পূর্ণতা'], labels: ['প্রেম — কৃষ্ণের প্রতি গভীর দিব্য অনুরাগ', 'স্নেহ — প্রেমের আরও নিবিড়তা', 'মান — অন্তরঙ্গ প্রেমের বিশেষ বক্রতা', 'প্রণয় — গভীর বিশ্বাস ও অন্তরঙ্গতা', 'রাগ — প্রেমের অত্যন্ত গভীর আকর্ষণ', 'অনুরাগ — প্রিয়তমকে নিত্যনতুনভাবে অনুভব', 'ভাব — দিব্য প্রেমের উৎকৃষ্ট প্রকাশ', 'মহাভাব — দিব্য প্রেমের অত্যন্ত উৎকৃষ্ট অবস্থা', 'মাদনাখ্য মহাভাব — শ্রীমতী রাধারাণীর অনন্য প্রেম'], tones: { 'প্রেম — কৃষ্ণের প্রতি গভীর দিব্য অনুরাগ': 'rose', 'স্নেহ — প্রেমের আরও নিবিড়তা': 'rose', 'মান — অন্তরঙ্গ প্রেমের বিশেষ বক্রতা': 'rose', 'প্রণয় — গভীর বিশ্বাস ও অন্তরঙ্গতা': 'rose', 'রাগ — প্রেমের অত্যন্ত গভীর আকর্ষণ': 'rose', 'অনুরাগ — প্রিয়তমকে নিত্যনতুনভাবে অনুভব': 'rose', 'ভাব — দিব্য প্রেমের উৎকৃষ্ট প্রকাশ': 'rose', 'মহাভাব — দিব্য প্রেমের অত্যন্ত উৎকৃষ্ট অবস্থা': 'rose', 'মাদনাখ্য মহাভাব — শ্রীমতী রাধারাণীর অনন্য প্রেম': 'saffron' } },
  { path: '/articles/vrindavan-rasa-gopigita.html', key: 'krishna-five-principal-rasas', nodes: 11, edges: 10, labels: ['শ্রীকৃষ্ণ — প্রেমের পরম বিষয়', 'শান্তরস', 'দাস্যরস', 'সখ্যরস', 'বাৎসল্যরস', 'মাধুর্যরস', 'শান্তনিষ্ঠা ও জড়তৃষ্ণার ত্যাগ', 'সেবক ও প্রভুর সম্পর্ক', 'বন্ধুত্ব ও অন্তরঙ্গতা', 'সন্তানের প্রতি স্নেহ ও পালন', 'প্রিয়তমের প্রতি অন্তরঙ্গ প্রেম'], tones: { 'শ্রীকৃষ্ণ — প্রেমের পরম বিষয়': 'saffron', 'শান্তরস': 'sage', 'শান্তনিষ্ঠা ও জড়তৃষ্ণার ত্যাগ': 'sage', 'দাস্যরস': 'rose', 'সেবক ও প্রভুর সম্পর্ক': 'rose', 'সখ্যরস': 'rose', 'বন্ধুত্ব ও অন্তরঙ্গতা': 'rose', 'বাৎসল্যরস': 'rose', 'সন্তানের প্রতি স্নেহ ও পালন': 'rose', 'মাধুর্যরস': 'rose', 'প্রিয়তমের প্রতি অন্তরঙ্গ প্রেম': 'rose' } }
);
const widths = [320, 360, 390, 430, 768, 1280, 1440];
const expectedStepTwoEdges = {
  'three-purusha-functions': ['A_B', 'A_C', 'A_D', 'B_E', 'C_F', 'D_G'],
  'shiva-tattva-milk-curd-analogy': ['A_B', 'A_C', 'B_D', 'D_E', 'C_F', 'F_G', 'E_H', 'G_H'],
  'jiva-bondage-and-bhakti': ['A_B', 'B_C', 'C_D', 'D_E', 'A_F', 'F_G', 'G_H', 'H_I']
};
const expectedStepThreeEdges = {
  'puranjana-sense-attachment-bondage': ['A_B', 'B_C', 'C_D', 'D_E', 'E_F'],
  'dhruva-desire-to-devotion': ['A_B', 'B_C', 'C_D', 'D_E', 'E_F'],
  'ambarisha-durvasa-two-responses': ['A_B', 'A_C', 'B_D', 'D_E', 'E_F', 'F_G', 'C_H', 'H_I', 'I_J', 'J_K', 'G_L', 'K_L']
};
const expectedStepFourEdges = {
  'uddhava-jnana-vairagya-bhakti': ['A_B', 'A_C', 'A_D', 'B_E', 'C_E', 'D_E', 'E_F', 'D_B', 'D_C'],
  'radha-prema-mahabhava': ['A_B', 'B_C', 'C_D', 'D_E', 'E_F', 'F_G', 'G_H', 'H_I'],
  'krishna-five-principal-rasas': ['A_B', 'A_C', 'A_D', 'A_E', 'A_F', 'B_G', 'C_H', 'D_I', 'E_J', 'F_K']
};
const expectedDottedEdges = {
  'uddhava-jnana-vairagya-bhakti': ['D_B', 'D_C'],
  'radha-prema-mahabhava': ['H_I']
};
const expectedTimelineTopology = {
  'timeline-puranic-time-hierarchy': ['A_B','B_C','C_D','D_E','D_F','D_G','D_H'],
  'timeline-manu-family-branches': ['A_B','A_C','A_D','A_E','A_F','B_G','C_H','E_I','F_J'],
  'timeline-manu-dhruva-lineage': ['A_B','B_C','B_D','C_E','D_F','G_E'],
  'timeline-dhruva-prithu-prachetas': ['A_B','B_C','C_D','D_E','E_F','G_E','H_F'],
  'timeline-rishabha-bharata-lineage': ['A_B','B_C','C_D','D_E','E_F'],
  'timeline-bharata-three-births': ['A_B','B_C','C_D','D_E','E_F','F_G'],
  'timeline-jaya-vijaya-three-births': ['A_B','B_C','C_D','B_E','C_F','D_G'],
  'timeline-jaya-vijaya-prahlada': ['A_B','A_C','C_D','E_B','F_C','F_D'],
  'timeline-narada-spiritual-relationships': ['A_B','A_C','A_D','A_E','A_F'],
  'timeline-solar-lunar-dynasties': ['A_B','B_C','C_D','D_E','E_F','F_G','H_I','I_J','J_K','K_L','K_M','L_N','N_O','O_P','M_Q','Q_R'],
  'timeline-krishna-contemporary-relationships': ['A_B','B_C','B_D','A_E','E_F','E_G','A_H','H_I','H_J','A_K','K_L','K_M'],
  'timeline-pandava-parikshit-lineage': ['A_B','A_C','A_D','A_E','A_F','D_G','G_H','H_I','J_H'],
  'timeline-narada-parikshit-teaching-lineage': ['A_B','B_C','C_D','D_E','E_F','E_G','G_H']
};
const expectedTimelineDottedEdges = {
  'timeline-manu-dhruva-lineage': ['G_E'],
  'timeline-dhruva-prithu-prachetas': ['G_E', 'H_F'],
  'timeline-jaya-vijaya-prahlada': ['F_D'],
  'timeline-pandava-parikshit-lineage': ['J_H']
};
const legacyTimelineDestinations = [
  ['timeline-section-onobvp', '১. ভূমিকা — ভাগবতের বিশাল চরিত্রজগৎ'],
  ['timeline-section-vywdnl', '৩. সৃষ্টির আদিপর্ব — ব্রহ্মা, ঋষি ও প্রজাপতি'],
  ['timeline-section-vhncak', 'ব্রহ্মা থেকে সৃষ্টির বিস্তার'],
  ['timeline-section-1n6td2k', '৪. স্বায়ম্ভুব মনুর বংশপরম্পরা'],
  ['timeline-section-1wlqac4', '৪. স্বায়ম্ভুব মনুর বংশপরম্পরা'],
  ['timeline-section-137dfjh', 'দেবহূতি ও ভগবান কপিলদেব'],
  ['timeline-section-1lscpa1', 'দেবহূতি ও ভগবান কপিলদেব'],
  ['timeline-section-nrzgrb', 'উত্তানপাদ ও ধ্রুব মহারাজ'],
  ['timeline-section-1yipz21', 'ধ্রুবের বংশধারায় পৃথু মহারাজ'],
  ['timeline-section-1yu8lsm', 'প্রাচীনবর্হি ও প্রচেতাগণ'],
  ['timeline-section-1kcwp4q', 'বিভিন্ন সময়পর্বে দেবর্ষি নারদ'],
  ['timeline-section-vyyb32', 'প্রিয়ব্রতের বংশধারায় ঋষভদেব ও ভরত'],
  ['timeline-section-1hpaaj6', 'ভরত মহারাজের তিন জন্ম'],
  ['timeline-section-1gqz8ci', '৬. অবতার ও ভক্তের পুরাণীয় ইতিহাস'],
  ['timeline-section-h8orag', 'হিরণ্যকশিপু ও প্রহ্লাদ মহারাজ'],
  ['timeline-section-1xrtquf', 'গজেন্দ্রের কাহিনি — তামস মন্বন্তরের প্রেক্ষাপট'],
  ['timeline-section-a6iv9a', '৭. সূর্যবংশ ও চন্দ্রবংশ — রাম ও কৃষ্ণের আবির্ভাবের পটভূমি'],
  ['timeline-section-otmwrz', 'সূর্যবংশ'],
  ['timeline-section-b65o8n', 'চন্দ্রবংশ'],
  ['timeline-section-vngklr', '৮. শ্রীকৃষ্ণের সমসাময়িক চরিত্রজগৎ'],
  ['timeline-section-qrxvgs', '৮. শ্রীকৃষ্ণের সমসাময়িক চরিত্রজগৎ'],
  ['timeline-section-1c03aeh', '৮. শ্রীকৃষ্ণের সমসাময়িক চরিত্রজগৎ'],
  ['timeline-section-1pd14n0', 'বসুদেব, দেবকী ও বলরাম'],
  ['timeline-section-1f5ql7b', 'বিদুর'],
  ['timeline-section-llw2mi', 'উদ্ধব'],
  ['timeline-section-1ek14ye', 'মৈত্রেয় মুনি'],
  ['timeline-section-js00fy', '৯. মহাভারত থেকে শ্রীমদ্ভাগবত — পরীক্ষিতের বংশপরিচয়'],
  ['timeline-section-zyf7f4', 'শুকদেব ও পরীক্ষিৎ'],
  ['timeline-section-15wpira', 'শুকদেব ও সূত গোস্বামী'],
  ['timeline-section-roj6rk', '১১. প্রধান চরিত্র ও পুরাণীয় কালপর্ব একনজরে'],
  ['timeline-section-qkq25h', '১২. ভাগবতের চরিত্রজগৎ বোঝার তিনটি দৃষ্টিকোণ']
];
const reviewScreenshotCapture = process.env.MERMAID_REVIEW_SCREENSHOTS === '1';

function hasNonzeroDottedStroke(dashArray) {
  const values = (dashArray && dashArray !== 'none' ? dashArray : '')
    .split(/[\s,]+/).map(Number.parseFloat).filter(value => Number.isFinite(value) && value > 0);
  return values.length >= 5 && values.slice(0, -1).every((value, index, pattern) => Math.abs(value - pattern[index % 2]) < 0.01);
}

async function diagramLabelGeometry(viewer, labels) {
  return viewer.locator('.flowchart-stage svg').evaluate((svg, expectedLabels) => {
    const normalize = value => value.replace(/\s+/g, ' ').trim();
    const viewport = svg.closest('.flowchart-viewport').getBoundingClientRect();
    const nodes = [...svg.querySelectorAll('.node')];
    const measurements = expectedLabels.map(expected => {
      const node = nodes.find(candidate => normalize(candidate.querySelector('.nodeLabel')?.textContent || '') === expected);
      if (!node) return { label: expected, missing: true };
      const label = node.querySelector('.nodeLabel');
      const nodeBox = node.getBoundingClientRect();
      const labelBox = label.getBoundingClientRect();
      const inset = 3;
      return {
        label: expected,
        node: { left: nodeBox.left, right: nodeBox.right, top: nodeBox.top, bottom: nodeBox.bottom, width: nodeBox.width, height: nodeBox.height },
        text: { left: labelBox.left, right: labelBox.right, top: labelBox.top, bottom: labelBox.bottom, width: labelBox.width, height: labelBox.height },
        completeNodeInsideViewer: nodeBox.left >= viewport.left + inset && nodeBox.right <= viewport.right - inset && nodeBox.top >= viewport.top + inset && nodeBox.bottom <= viewport.bottom - inset,
        labelInsideNode: labelBox.left >= nodeBox.left - inset && labelBox.right <= nodeBox.right + inset && labelBox.top >= nodeBox.top - inset && labelBox.bottom <= nodeBox.bottom + inset,
        labelFitsViewer: labelBox.width <= viewport.width - 8 && labelBox.height <= viewport.height - 8
      };
    });
    const transform = getComputedStyle(svg.closest('.flowchart-stage')).transform;
    return { viewport: { left: viewport.left, right: viewport.right, top: viewport.top, bottom: viewport.bottom, width: viewport.width, height: viewport.height }, measurements, scale: transform === 'none' ? 1 : new DOMMatrix(transform).a };
  }, labels);
}

async function zoomForReadableLabels(viewer, labels, minScale = 0.85) {
  const zoomIn = viewer.getByRole('button', { name: 'চিত্র বড় করুন' });
  for (let attempt = 0; attempt < 14; attempt += 1) {
    const geometry = await diagramLabelGeometry(viewer, labels);
    if (geometry.scale >= minScale && geometry.measurements.every(item => !item.missing && item.labelFitsViewer)) return geometry;
    await zoomIn.click();
  }
  return diagramLabelGeometry(viewer, labels);
}

async function panLabelsFullyIntoView(page, viewer, labels) {
  const viewport = viewer.locator('.flowchart-viewport');
  let geometry = await diagramLabelGeometry(viewer, labels);
  expect(geometry.measurements.every(item => !item.missing), `Expected SVG node labels exist: ${labels.join(' | ')}`).toBe(true);
  for (let attempt = 0; attempt < 12 && !geometry.measurements.every(item => item.completeNodeInsideViewer && item.labelInsideNode); attempt += 1) {
    const box = await viewport.boundingBox();
    const targetBoxes = geometry.measurements.filter(item => !item.missing).map(item => item.node);
    const left = Math.min(...targetBoxes.map(box => box.left));
    const right = Math.max(...targetBoxes.map(box => box.right));
    const top = Math.min(...targetBoxes.map(box => box.top));
    const bottom = Math.max(...targetBoxes.map(box => box.bottom));
    const dx = Math.max(-320, Math.min(320, box.x + box.width / 2 - (left + right) / 2));
    const dy = Math.max(-320, Math.min(320, box.y + box.height / 2 - (top + bottom) / 2));
    if (Math.abs(dx) < 2 && Math.abs(dy) < 2) break;
    await pageMouseDrag(page, viewer, dx, dy);
    geometry = await diagramLabelGeometry(viewer, labels);
  }
  return diagramLabelGeometry(viewer, labels);
}

async function pageMouseDrag(page, viewer, dx, dy) {
  const box = await viewer.locator('.flowchart-viewport').boundingBox();
  const viewport = page.viewportSize();
  if (!box || !viewport || ![dx, dy, box.x, box.y, box.width, box.height, viewport.width, viewport.height].every(Number.isFinite)) {
    throw new Error(`Cannot pan diagram with finite geometry: ${JSON.stringify({ box, viewport, dx, dy })}`);
  }
  const deltaX = Math.max(-(viewport.width - 20), Math.min(viewport.width - 20, dx));
  const deltaY = Math.max(-(viewport.height - 20), Math.min(viewport.height - 20, dy));
  const startX = deltaX >= 0
    ? Math.max(10, Math.min(box.x + box.width / 2, viewport.width - 10 - deltaX))
    : Math.min(viewport.width - 10, Math.max(box.x + box.width / 2, 10 - deltaX));
  const startY = deltaY >= 0
    ? Math.max(10, Math.min(box.y + box.height / 2, viewport.height - 10 - deltaY))
    : Math.min(viewport.height - 10, Math.max(box.y + box.height / 2, 10 - deltaY));
  if (![startX, startY, startX + deltaX, startY + deltaY].every(Number.isFinite)) {
    throw new Error(`Computed invalid pan coordinates: ${JSON.stringify({ box, viewport, dx, dy, startX, startY, deltaX, deltaY })}`);
  }
  await page.mouse.move(startX, startY);
  await page.mouse.down();
  await page.mouse.move(startX + deltaX, startY + deltaY, { steps: 4 });
  await page.mouse.up();
}

async function inlineDiagramGeometry(figure) {
  return figure.evaluate(element => {
    const svg = element.querySelector('svg');
    const preview = element.querySelector('.mermaid');
    const previewRect = preview.getBoundingClientRect();
    const svgRect = svg.getBoundingClientRect();
    const originalScrollLeft = preview.scrollLeft;
    preview.scrollLeft = 0;
    const leftRect = svg.getBoundingClientRect();
    const leftAccessible = leftRect.left >= preview.getBoundingClientRect().left - 1;
    const fits = svgRect.width <= preview.clientWidth + 2;
    const centered = fits && Math.abs((svgRect.left + svgRect.right) / 2 - (previewRect.left + previewRect.right) / 2) < 4;
    const startAligned = !fits && Math.abs(leftRect.left - preview.getBoundingClientRect().left) < 2;
    const maxScroll = Math.max(0, preview.scrollWidth - preview.clientWidth);
    preview.scrollLeft = maxScroll;
    const rightRect = svg.getBoundingClientRect();
    const rightAccessible = rightRect.right <= preview.getBoundingClientRect().right + 1;
    const atMaximum = Math.abs(preview.scrollLeft - maxScroll) < 1;
    preview.scrollLeft = originalScrollLeft;
    const nodes = [...svg.querySelectorAll('.node')].map(node => ({
      label: node.querySelector('.nodeLabel')?.textContent.replace(/\s+/g, ' ').trim(),
      tone: node.getAttribute('data-tone'),
    }));
    const edges = [...svg.querySelectorAll('.edgePaths path')].map(edge => {
      const dash = getComputedStyle(edge).strokeDasharray;
      const values = (dash && dash !== 'none' ? dash : '').split(/[\s,]+/).map(Number.parseFloat).filter(value => Number.isFinite(value) && value > 0);
      const dottedPattern = values.length >= 5 && values.slice(0, -1).every((value, index, pattern) => Math.abs(value - pattern[index % 2]) < 0.01);
      return { id: edge.id, pattern: edge.classList.contains('edge-pattern-dotted') ? 'dotted' : 'solid', dottedPattern, dashValues: values };
    });
    return {
      centered, startAligned, leftAccessible, rightAccessible, atMaximum, fits,
      edges,
      edgeLabels: [...svg.querySelectorAll('.edgeLabel')].map(label => label.textContent.replace(/\s+/g, ' ').trim()),
      nodes,
      fontSizes: [...svg.querySelectorAll('.node .nodeLabel')].map(node => Number.parseFloat(getComputedStyle(node).fontSize)),
      previewWidth: preview.clientWidth,
      previewScrollWidth: preview.scrollWidth,
      svgWidth: svgRect.width,
      documentWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
      negativeOverflow: Math.max(0, previewRect.left - svgRect.left),
    };
  });
}

function expectSynthesisEdgePatterns(edges, label) {
  const dottedPairs = ['B_G', 'C_G', 'D_G', 'E_G', 'F_G'];
  const solidPairs = ['A_B', 'A_C', 'A_D', 'A_E', 'A_F'];
  const find = pair => edges.find(edge => edge.id.includes(`_${pair}_`));
  for (const pair of dottedPairs) {
    const edge = find(pair);
    expect(edge, `${label}: dotted connection ${pair} exists`).toBeDefined();
    expect(edge.pattern, `${label}: ${pair} uses dotted edge style`).toBe('dotted');
    expect(edge.dottedPattern, `${label}: ${pair} has a computed nonzero dash pattern`).toBe(true);
    expect(edge.dashValues.some(value => value > 0), `${label}: ${pair} has nonzero dash lengths`).toBe(true);
  }
  for (const pair of solidPairs) {
    const edge = find(pair);
    expect(edge, `${label}: solid connection ${pair} exists`).toBeDefined();
    expect(edge.pattern, `${label}: ${pair} remains solid`).toBe('solid');
    expect(edge.dottedPattern, `${label}: ${pair} has no repeated dotted pattern`).toBe(false);
  }
  expect(edges).toHaveLength(10);
}

function expectPngDimensions(buffer, width, height) {
  expect(buffer.readUInt32BE(16)).toBe(width);
  expect(buffer.readUInt32BE(20)).toBe(height);
}

test('all approved Mermaid diagrams render cleanly at required viewports', async ({ page }) => {
  for (const article of articles) {
    for (const width of widths) {
      await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
      await page.goto(article.path);
      const figure = page.locator(`.knowledge-diagram[data-mermaid-id="${article.key}"]`);
      await expect(figure.locator('svg')).toBeVisible();
      await expect(figure.locator('.diagram-error')).toHaveCount(0);
      const result = await page.evaluate(({ key }) => {
        const figure = document.querySelector(`.knowledge-diagram[data-mermaid-id="${key}"]`);
        const preview = figure.querySelector('.mermaid');
        const svg = figure.querySelector('svg');
        const rect = svg.getBoundingClientRect();
        const previewRect = preview.getBoundingClientRect();
        return {
          documentWidth: document.documentElement.scrollWidth,
          clientWidth: document.documentElement.clientWidth,
          nodeCount: figure.querySelectorAll('svg .node').length,
          edgeCount: figure.querySelectorAll('svg .edgePaths path').length,
          edgeIds: [...figure.querySelectorAll('svg .edgePaths path')].map(path => path.id),
          dottedEdges: [...figure.querySelectorAll('svg .edgePaths path')].filter(path => {
            const dash = getComputedStyle(path).strokeDasharray;
            const values = (dash && dash !== 'none' ? dash : '').split(/[\s,]+/).map(Number.parseFloat).filter(value => Number.isFinite(value) && value > 0);
            const repeatedShortPattern = values.length >= 5 && values.slice(0, -1).every((value, index, pattern) => Math.abs(value - pattern[index % 2]) < 0.01);
            return path.classList.contains('edge-pattern-dotted') && repeatedShortPattern;
          }).map(path => path.id),
          solidEdges: [...figure.querySelectorAll('svg .edgePaths path')].filter(path => {
            const dash = getComputedStyle(path).strokeDasharray;
            const values = (dash && dash !== 'none' ? dash : '').split(/[\s,]+/).map(Number.parseFloat).filter(value => Number.isFinite(value) && value > 0);
            const repeatedShortPattern = values.length >= 5 && values.slice(0, -1).every((value, index, pattern) => Math.abs(value - pattern[index % 2]) < 0.01);
            return path.classList.contains('edge-pattern-solid') && !repeatedShortPattern;
          }).map(path => path.id),
          edgeLabels: [...figure.querySelectorAll('svg .edgeLabel')].map(node => node.textContent.replace(/\s+/g, ' ').trim()),
          labels: [...figure.querySelectorAll('svg .node .nodeLabel')].map(node => node.textContent.replace(/\s+/g, ' ').trim()),
          tones: [...figure.querySelectorAll('svg .node')].map(node => ({ label: node.querySelector('.nodeLabel')?.textContent.replace(/\s+/g, ' ').trim(), tone: node.getAttribute('data-tone') })),
          fontSizes: [...figure.querySelectorAll('svg .node .nodeLabel')].map(node => Number.parseFloat(getComputedStyle(node).fontSize)),
          centered: rect.width <= preview.clientWidth + 2 ? Math.abs((rect.left + rect.right) / 2 - (previewRect.left + previewRect.right) / 2) < 3 : true,
          preview: { client: preview.clientWidth, scroll: preview.scrollWidth, svg: rect.width },
          svgLeft: rect.left,
          previewLeft: previewRect.left
        };
      }, { key: article.key });
      expect(result.documentWidth, `${article.path} overflows at ${width}px`).toBeLessThanOrEqual(result.clientWidth + 1);
      expect(result.nodeCount).toBe(article.nodes);
      expect(result.edgeCount).toBe(article.edges);
      for (const pair of [...(expectedStepTwoEdges[article.key] || []), ...(expectedStepThreeEdges[article.key] || []), ...(expectedStepFourEdges[article.key] || [])]) expect(result.edgeIds.some(id => id.includes(`_${pair}_`)), `${article.key} is missing rendered edge ${pair}`).toBe(true);
      for (const pair of expectedDottedEdges[article.key] || []) expect(result.dottedEdges.some(id => id.includes(`_${pair}_`)), `${article.key} dotted edge ${pair} must render with a dash pattern`).toBe(true);
      for (const pair of (expectedStepFourEdges[article.key] || []).filter(pair => !(expectedDottedEdges[article.key] || []).includes(pair))) expect(result.solidEdges.some(id => id.includes(`_${pair}_`)), `${article.key} ordinary edge ${pair} must retain a solid pattern`).toBe(true);
      expect(result.labels).toEqual(expect.arrayContaining(article.labels));
      if (article.edgeLabels) expect(result.edgeLabels).toEqual(expect.arrayContaining(article.edgeLabels));
      expect(Object.fromEntries(result.tones.map(({ label, tone }) => [label, tone]))).toEqual(article.tones);
      expect(Math.min(...result.fontSizes)).toBeGreaterThanOrEqual(14);
      expect(result.centered).toBe(true);
      if (result.preview.svg > result.preview.client + 2) expect(Math.abs(result.svgLeft - result.previewLeft)).toBeLessThan(2);
      if (width === 390 || width === 1280) {
        await figure.locator('.mermaid').evaluate(element => { element.scrollLeft = 0; });
        await page.evaluate(() => { const figure = document.querySelector('.knowledge-diagram'); window.scrollTo(0, window.scrollY + figure.getBoundingClientRect().top - 90); });
        if (article.key === 'three-purusha-functions' || article.key === 'shiva-tattva-milk-curd-analogy' || article.key === 'jiva-bondage-and-bhakti') {
          await figure.screenshot({ path: `test-results/mermaid/${article.key}-${width}px.png` });
        }
        if (reviewScreenshotCapture && (width === 390 || width === 1280)) {
          const step = expectedStepThreeEdges[article.key] ? 'step-03' : expectedStepFourEdges[article.key] ? 'step-04' : null;
          if (step) {
            const size = width === 390 ? 'mobile-390x844' : 'desktop-1280x900';
            const screenshot = await page.screenshot({ path: `docs/mermaid-review/${step}/${article.key}-${size}.png` });
            expect(screenshot.readUInt32BE(16)).toBe(width);
            expect(screenshot.readUInt32BE(20)).toBe(width === 390 ? 844 : 900);
          }
        }
        await page.screenshot({ path: `test-results/mermaid/${article.key}-${width}px-full.png` });
      }
      if (result.preview.scroll > result.preview.client + 2) {
        const scrollLeft = await figure.locator('.mermaid').evaluate(element => { element.scrollLeft = element.scrollWidth; return element.scrollLeft; });
        expect(scrollLeft).toBeGreaterThan(0);
        const rightEdge = await page.evaluate(({ key }) => {
          const figure = document.querySelector(`.knowledge-diagram[data-mermaid-id="${key}"]`);
          return { svg: figure.querySelector('svg').getBoundingClientRect().right, viewport: figure.querySelector('.mermaid').getBoundingClientRect().right };
        }, { key: article.key });
        expect(rightEdge.svg).toBeLessThanOrEqual(rightEdge.viewport + 2);
      }
    }
  }
});

test('viewer supports zoom, pan, fit, keyboard, Escape and focus restoration', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(articles[0].path);
  const figure = page.locator('.knowledge-diagram').first();
  const expand = figure.locator('[data-open-flowchart]');
  await expect(expand).toBeEnabled();
  await expand.click();
  const viewer = page.locator('#flowchart-viewer');
  await expect(viewer).toHaveJSProperty('open', true);
  const stage = viewer.locator('.flowchart-stage');
  const fitted = await stage.evaluate(element => element.style.transform);
  await viewer.getByRole('button', { name: 'চিত্র বড় করুন' }).click();
  const zoomed = await stage.evaluate(element => element.style.transform);
  expect(zoomed).not.toBe(fitted);
  const viewport = viewer.locator('.flowchart-viewport');
  const box = await viewport.boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 + 70, box.y + box.height / 2 + 45);
  await page.mouse.up();
  const panned = await stage.evaluate(element => element.style.transform);
  expect(panned).not.toBe(zoomed);
  await viewport.focus();
  await page.keyboard.press('ArrowRight');
  const keyboardPanned = await stage.evaluate(element => element.style.transform);
  expect(keyboardPanned).not.toBe(panned);
  await viewer.getByRole('button', { name: 'পুরো চিত্র' }).click();
  const reset = await stage.evaluate(element => element.style.transform);
  expect(reset).not.toBe(keyboardPanned);
  await page.keyboard.press('Escape');
  await expect(viewer).not.toHaveJSProperty('open', true);
  await expect(expand).toBeFocused();
});

test('all twelve approved diagrams preserve labels, edges and tones in the viewer on mobile and desktop', async ({ page }) => {
  for (const article of articles) {
    for (const width of [390, 1280]) {
      await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
      await page.goto(article.path);
      const figure = page.locator(`.knowledge-diagram[data-mermaid-id="${article.key}"]`);
      const expand = figure.locator('[data-open-flowchart]');
      await expect(expand).toBeEnabled();
      await expand.click();

      const viewer = page.locator('#flowchart-viewer');
      const svg = viewer.locator('.flowchart-stage svg');
      await expect(viewer).toHaveJSProperty('open', true);
      await expect(svg).toBeVisible();
      const rendered = await svg.evaluate(element => ({
        labels: [...element.querySelectorAll('.node .nodeLabel')].map(node => node.textContent.replace(/\s+/g, ' ').trim()),
        tones: Object.fromEntries([...element.querySelectorAll('.node')].map(node => [node.querySelector('.nodeLabel')?.textContent.replace(/\s+/g, ' ').trim(), node.getAttribute('data-tone')])),
        edgeCount: element.querySelectorAll('.edgePaths path').length,
        edgeIds: [...element.querySelectorAll('.edgePaths path')].map(path => path.id),
        dottedEdges: [...element.querySelectorAll('.edgePaths path')].filter(path => {
          const dash = getComputedStyle(path).strokeDasharray;
          const values = (dash && dash !== 'none' ? dash : '').split(/[\s,]+/).map(Number.parseFloat).filter(value => Number.isFinite(value) && value > 0);
          const repeatedShortPattern = values.length >= 5 && values.slice(0, -1).every((value, index, pattern) => Math.abs(value - pattern[index % 2]) < 0.01);
          return path.classList.contains('edge-pattern-dotted') && repeatedShortPattern;
        }).map(path => path.id),
        solidEdges: [...element.querySelectorAll('.edgePaths path')].filter(path => {
          const dash = getComputedStyle(path).strokeDasharray;
          const values = (dash && dash !== 'none' ? dash : '').split(/[\s,]+/).map(Number.parseFloat).filter(value => Number.isFinite(value) && value > 0);
          const repeatedShortPattern = values.length >= 5 && values.slice(0, -1).every((value, index, pattern) => Math.abs(value - pattern[index % 2]) < 0.01);
          return path.classList.contains('edge-pattern-solid') && !repeatedShortPattern;
        }).map(path => path.id),
        connectorsVisible: [...element.querySelectorAll('.edgePaths path')].every(path => path.getAttribute('d') && getComputedStyle(path).visibility !== 'hidden'),
        edgeLabels: [...element.querySelectorAll('.edgeLabel')].map(label => {
          const rect = label.getBoundingClientRect();
          const viewport = element.closest('.flowchart-viewport').getBoundingClientRect();
          return {
            text: label.textContent.replace(/\s+/g, ' ').trim(),
            visible: getComputedStyle(label).visibility !== 'hidden' && rect.width > 0 && rect.height > 0,
            insideViewer: rect.left >= viewport.left - 1 && rect.right <= viewport.right + 1 && rect.top >= viewport.top - 1 && rect.bottom <= viewport.bottom + 1
          };
        })
      }));
      expect(rendered.labels).toEqual(expect.arrayContaining(article.labels));
      expect(rendered.tones).toEqual(article.tones);
      expect(rendered.edgeCount).toBe(article.edges);
      expect(rendered.connectorsVisible).toBe(true);
      for (const pair of expectedDottedEdges[article.key] || []) expect(rendered.dottedEdges.some(id => id.includes(`_${pair}_`)), `${article.key} viewer dotted edge ${pair} must retain its dash pattern`).toBe(true);
      for (const pair of (expectedStepFourEdges[article.key] || []).filter(pair => !(expectedDottedEdges[article.key] || []).includes(pair))) expect(rendered.solidEdges.some(id => id.includes(`_${pair}_`)), `${article.key} viewer ordinary edge ${pair} must retain a solid pattern`).toBe(true);

      if (reviewScreenshotCapture && article.key === 'ambarisha-durvasa-two-responses' && width === 390) {
        const screenshot = await viewer.locator('.flowchart-shell').screenshot({ path: 'docs/mermaid-review/step-03/ambarisha-durvasa-two-responses-viewer-mobile-390x844.png' });
        expect(screenshot.readUInt32BE(16)).toBe(390);
        expect(screenshot.readUInt32BE(20)).toBe(844);
      }
      if (reviewScreenshotCapture && article.key === 'krishna-five-principal-rasas' && width === 390) {
        const screenshot = await viewer.locator('.flowchart-shell').screenshot({ path: 'docs/mermaid-review/step-04/krishna-five-principal-rasas-viewer-fit-mobile-390x844.png' });
        expect(screenshot.readUInt32BE(16)).toBe(390);
        expect(screenshot.readUInt32BE(20)).toBe(844);
      }

      if (article.edgeLabels) {
        for (const label of article.edgeLabels) {
          const match = rendered.edgeLabels.find(edge => edge.text === label);
          expect(match, `Viewer edge label missing: ${label}`).toBeTruthy();
          expect(match.visible, `Viewer edge label is hidden: ${label}`).toBe(true);
          expect(match.insideViewer, `Viewer edge label is clipped: ${label}`).toBe(true);
        }
      }

      const stage = viewer.locator('.flowchart-stage');
      const fitTransform = await stage.evaluate(element => element.style.transform);
      await viewer.getByRole('button', { name: 'চিত্র বড় করুন' }).click();
      const zoomTransform = await stage.evaluate(element => element.style.transform);
      expect(zoomTransform).not.toBe(fitTransform);

      const viewport = viewer.locator('.flowchart-viewport');
      const panNeeded = await svg.evaluate(element => {
        const diagram = element.getBoundingClientRect();
        const view = element.closest('.flowchart-viewport').getBoundingClientRect();
        return diagram.width > view.width + 2 || diagram.height > view.height + 2;
      });
      if (panNeeded) {
        const box = await viewport.boundingBox();
        await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
        await page.mouse.down();
        await page.mouse.move(box.x + box.width / 2 + 54, box.y + box.height / 2 + 42);
        await page.mouse.up();
        expect(await stage.evaluate(element => element.style.transform)).not.toBe(zoomTransform);
      }

      await viewer.getByRole('button', { name: 'পুরো চিত্র' }).click();
      expect(await stage.evaluate(element => element.style.transform)).not.toBe(zoomTransform);
      await viewer.getByRole('button', { name: 'বন্ধ করুন' }).click();
      await expect(viewer).not.toHaveJSProperty('open', true);
      await expect(expand).toBeFocused();
    }
  }
});

test('mobile viewer pans complete Ambarisha–Durvasa labels into view', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/articles/shikha-porbo-8-ambarisha-durvasa.html');
  const figure = page.locator('.knowledge-diagram[data-mermaid-id="ambarisha-durvasa-two-responses"]');
  const expand = figure.locator('[data-open-flowchart]');
  await expect(expand).toBeEnabled();
  await expand.click();

  const viewer = page.locator('#flowchart-viewer');
  const svg = viewer.locator('.flowchart-stage svg');
  await expect(svg.locator('.node')).toHaveCount(12);
  const targets = ['দুর্বাসা মুনি', 'অম্বরীষ মহারাজ', 'সংঘাতের অবসান ও পুনর্মিলন'];
  const readable = await zoomForReadableLabels(viewer, targets, 0.85);
  expect(readable.scale).toBeGreaterThanOrEqual(0.85);
  for (const label of targets) {
    const geometry = await panLabelsFullyIntoView(page, viewer, [label]);
    expect(geometry.measurements[0].missing, `${label} node should exist`).toBeFalsy();
    expect(geometry.measurements[0].completeNodeInsideViewer, `${label} complete node and label should be visible after panning`).toBe(true);
    expect(geometry.measurements[0].labelInsideNode, `${label} text should not be clipped by its node`).toBe(true);
    expect(geometry.measurements[0].labelFitsViewer, `${label} label should fit within the viewer`).toBe(true);
  }
  await viewer.getByRole('button', { name: 'পুরো চিত্র' }).click();
  await viewer.getByRole('button', { name: 'বন্ধ করুন' }).click();
  await expect(expand).toBeFocused();
});

test('Step 04 mobile viewers reach the outer Panchorasa branches and the Mahabhava culmination', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/articles/vrindavan-rasa-gopigita.html');
  const rasaFigure = page.locator('.knowledge-diagram[data-mermaid-id="krishna-five-principal-rasas"]');
  const rasaExpand = rasaFigure.locator('[data-open-flowchart]');
  await expect(rasaExpand).toBeEnabled();
  await rasaExpand.click();
  const rasaViewer = page.locator('#flowchart-viewer');
  const rasaSvg = rasaViewer.locator('.flowchart-stage svg');
  await expect(rasaSvg.locator('.node')).toHaveCount(11);
  await expect(rasaSvg.locator('.edgePaths path')).toHaveCount(10);

  const outerLabels = ['শান্তরস', 'শান্তনিষ্ঠা ও জড়তৃষ্ণার ত্যাগ', 'মাধুর্যরস', 'প্রিয়তমের প্রতি অন্তরঙ্গ প্রেম'];
  const rasaReadable = await zoomForReadableLabels(rasaViewer, outerLabels, 0.85);
  expect(rasaReadable.scale).toBeGreaterThanOrEqual(0.85);
  for (const [index, label] of outerLabels.entries()) {
    const geometry = await panLabelsFullyIntoView(page, rasaViewer, [label]);
    const result = geometry.measurements[0];
    expect(result.missing, `${label} node should exist`).toBeFalsy();
    expect(result.completeNodeInsideViewer, `${label} complete outer-branch node should be reachable`).toBe(true);
    expect(result.labelInsideNode, `${label} should not be clipped by its SVG node`).toBe(true);
    expect(result.labelFitsViewer, `${label} should fit inside the viewer`).toBe(true);
    if (reviewScreenshotCapture && index === 0) {
      const screenshot = await rasaViewer.locator('.flowchart-shell').screenshot({ path: 'docs/mermaid-review/step-04/krishna-five-principal-rasas-viewer-left-branch-mobile-390x844.png' });
      expect(screenshot.readUInt32BE(16)).toBe(390);
      expect(screenshot.readUInt32BE(20)).toBe(844);
    }
    if (reviewScreenshotCapture && index === outerLabels.length - 1) {
      const screenshot = await rasaViewer.locator('.flowchart-shell').screenshot({ path: 'docs/mermaid-review/step-04/krishna-five-principal-rasas-viewer-right-branch-mobile-390x844.png' });
      expect(screenshot.readUInt32BE(16)).toBe(390);
      expect(screenshot.readUInt32BE(20)).toBe(844);
    }
  }
  await rasaViewer.getByRole('button', { name: 'বন্ধ করুন' }).click();
  await expect(rasaExpand).toBeFocused();

  await page.goto('/articles/radha-mahaprabhu-prema-tattva.html');
  const premaFigure = page.locator('.knowledge-diagram[data-mermaid-id="radha-prema-mahabhava"]');
  const premaExpand = premaFigure.locator('[data-open-flowchart]');
  await expect(premaExpand).toBeEnabled();
  await premaExpand.click();
  const premaViewer = page.locator('#flowchart-viewer');
  const premaSvg = premaViewer.locator('.flowchart-stage svg');
  await expect(premaSvg.locator('.node')).toHaveCount(9);
  await expect(premaSvg.locator('.edgePaths path')).toHaveCount(8);
  const firstLabel = 'প্রেম — কৃষ্ণের প্রতি গভীর দিব্য অনুরাগ';
  const culminationLabel = 'মাদনাখ্য মহাভাব — শ্রীমতী রাধারাণীর অনন্য প্রেম';
  const premaReadable = await zoomForReadableLabels(premaViewer, [firstLabel, culminationLabel], 0.85);
  expect(premaReadable.scale).toBeGreaterThanOrEqual(0.85);
  for (const label of [firstLabel, culminationLabel]) {
    const geometry = await panLabelsFullyIntoView(page, premaViewer, [label]);
    expect(geometry.measurements[0].completeNodeInsideViewer, `${label} complete node should be reachable`).toBe(true);
    expect(geometry.measurements[0].labelInsideNode, `${label} should not be clipped by its SVG node`).toBe(true);
    expect(geometry.measurements[0].labelFitsViewer, `${label} should fit inside the viewer`).toBe(true);
  }
  const edge = await premaSvg.locator('.edgeLabel').evaluateAll(elements => elements.map(element => {
    const rect = element.getBoundingClientRect();
    const view = element.closest('.flowchart-viewport').getBoundingClientRect();
    return { text: element.textContent.replace(/\s+/g, ' ').trim(), visible: rect.left >= view.left + 2 && rect.right <= view.right - 2 && rect.top >= view.top + 2 && rect.bottom <= view.bottom - 2 };
  }));
  const culminationEdges = edge.filter(item => item.text === 'রাধারাণীতে অনন্য পূর্ণতা');
  expect(culminationEdges.length).toBeGreaterThan(0);
  expect(culminationEdges.every(item => item.visible)).toBe(true);
  if (reviewScreenshotCapture) {
    const screenshot = await premaViewer.locator('.flowchart-shell').screenshot({ path: 'docs/mermaid-review/step-04/radha-prema-mahabhava-viewer-culmination-mobile-390x844.png' });
    expect(screenshot.readUInt32BE(16)).toBe(390);
    expect(screenshot.readUInt32BE(20)).toBe(844);
  }
  await premaViewer.getByRole('button', { name: 'বন্ধ করুন' }).click();
  await expect(premaExpand).toBeFocused();
});

test('already-rendered diagrams realign and remain fully scrollable after viewport changes', async ({ page }) => {
  const sequences = [[1280, 390], [390, 1280], [390, 768, 360]];
  for (const widths of sequences) {
    await page.setViewportSize({ width: widths[0], height: 900 });
    await page.goto(articles[0].path);
    const figure = page.locator('.knowledge-diagram').first();
    await expect(figure.locator('svg')).toBeVisible();
    for (const width of widths) {
      if (width !== widths[0]) await page.setViewportSize({ width, height: 900 });
      await expect.poll(async () => figure.locator('.mermaid svg').evaluate(svg => {
        const preview = svg.closest('.mermaid');
        const naturalWidth = svg.viewBox?.baseVal?.width || Number.parseFloat(svg.getAttribute('width'));
        const expected = naturalWidth > preview.clientWidth + 1 ? '0px' : 'auto';
        return (svg.style.marginInlineStart || getComputedStyle(svg).marginInlineStart) === expected;
      })).toBe(true);
      const metrics = await figure.evaluate(element => {
        const preview = element.querySelector('.mermaid');
        const svg = preview.querySelector('svg');
        const svgRect = svg.getBoundingClientRect();
        const viewportRect = preview.getBoundingClientRect();
        return {
          pageWidth: document.documentElement.scrollWidth,
          clientWidth: document.documentElement.clientWidth,
          viewportWidth: preview.clientWidth,
          scrollWidth: preview.scrollWidth,
          svgWidth: svgRect.width,
          svgLeft: svgRect.left,
          viewportLeft: viewportRect.left,
          centered: Math.abs((svgRect.left + svgRect.right) / 2 - (viewportRect.left + viewportRect.right) / 2) < 3,
        };
      });
      expect(metrics.pageWidth).toBeLessThanOrEqual(metrics.clientWidth + 1);
      if (metrics.svgWidth <= metrics.viewportWidth + 1) expect(metrics.centered).toBe(true);
      else {
        expect(Math.abs(metrics.svgLeft - metrics.viewportLeft)).toBeLessThan(2);
        const scroll = await figure.locator('.mermaid').evaluate(element => {
          element.scrollLeft = element.scrollWidth;
          return { left: element.scrollLeft, max: element.scrollWidth - element.clientWidth, right: element.querySelector('svg').getBoundingClientRect().right, viewport: element.getBoundingClientRect().right };
        });
        expect(scroll.left).toBeGreaterThan(0);
        expect(Math.abs(scroll.left - scroll.max)).toBeLessThanOrEqual(1);
        expect(scroll.right).toBeLessThanOrEqual(scroll.viewport + 2);
        await figure.locator('.mermaid').evaluate(element => { element.scrollLeft = 0; });
      }
    }
  }
});

test('viewer clone remaps root and descendant SVG IDs without breaking references or styles', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(articles[0].path);
  const figure = page.locator('.knowledge-diagram').first();
  const sourceReferences = await figure.locator('svg').evaluate(svg => {
    const ids = [svg, ...svg.querySelectorAll('*')].filter(element => element.id).map(element => element.id);
    const styles = [...svg.querySelectorAll('style')].map(style => style.textContent);
    return { ids, styleIds: ids.filter(id => styles.some(css => css.includes(`#${id}`))) };
  });
  await figure.locator('[data-open-flowchart]').click();
  const viewerSvg = page.locator('#flowchart-viewer svg');
  const result = await viewerSvg.evaluate(svg => {
    const rootIds = [svg, ...svg.querySelectorAll('*')].filter(element => element.id).map(element => element.id);
    const refs = [];
    for (const node of [svg, ...svg.querySelectorAll('*')]) {
      for (const attr of [...node.attributes]) {
        for (const match of attr.value.matchAll(/url\(#([^\)]+)\)/g)) refs.push(match[1]);
        if (attr.name === 'href' || attr.name === 'xlink:href') { const match = attr.value.match(/^#(.+)$/); if (match) refs.push(match[1]); }
        if (attr.name === 'aria-labelledby' || attr.name === 'aria-describedby') refs.push(...attr.value.split(/\s+/));
      }
    }
    const allIds = [...document.querySelectorAll('[id]')].map(element => element.id);
    return {
      rootId: svg.id,
      ids: rootIds,
      styleTexts: [...svg.querySelectorAll('style')].map(style => style.textContent),
      allIdsUnique: new Set(allIds).size === allIds.length,
      refsResolve: refs.every(id => rootIds.includes(id)),
      markerCount: svg.querySelectorAll('marker[id]').length,
      markerReferences: svg.querySelectorAll('[marker-start], [marker-mid], [marker-end]').length,
      markerShapes: [...svg.querySelectorAll('marker')].reduce((count, marker) => count + marker.querySelectorAll('path, polygon').length, 0),
      toneCounts: [...svg.querySelectorAll('.node[data-tone]')].map(node => node.getAttribute('data-tone')),
      paths: svg.querySelectorAll('.edgePaths path').length,
    };
  });
  expect(result.rootId).toBeTruthy();
  expect(sourceReferences.ids).not.toContain(result.rootId);
  expect(result.allIdsUnique).toBe(true);
  expect(result.refsResolve).toBe(true);
  const mappedStyleIds = sourceReferences.styleIds.map(id => result.ids[sourceReferences.ids.indexOf(id)]);
  const cloneCssIds = result.styleTexts.flatMap(css => [...css.matchAll(/#([\w-]+)/g)].map(match => match[1]));
  expect(mappedStyleIds.length).toBeGreaterThan(0);
  for (const id of mappedStyleIds) expect(cloneCssIds).toContain(id);
  expect(result.markerCount).toBeGreaterThan(0);
  expect(result.markerReferences).toBeGreaterThan(0);
  expect(result.markerShapes).toBeGreaterThan(0);
  expect(result.paths).toBe(8);
  expect(new Set(result.toneCounts).size).toBeGreaterThan(1);
  await expect(page.locator('#flowchart-viewer')).toHaveJSProperty('open', true);
  await page.locator('#flowchart-viewer [data-close-flowchart]').click();
});

test('Kapila custom map remains alongside the new Mermaid diagram', async ({ page }) => {
  for (const [width, name] of [[390, 'mobile'], [1280, 'desktop']]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto(articles[1].path);
    await expect(page.locator('.knowledge-diagram[data-mermaid-id="kapila-mind-orientations"] svg')).toBeVisible();
    await expect(page.locator('.kapila-mind-map')).toHaveCount(1);
    await page.screenshot({ path: `test-results/mermaid/kapila-placement-${name}-full.png`, fullPage: true });
  }
});

test('viewer can be panned with touch input', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(articles[1].path);
  const figure = page.locator('.knowledge-diagram').first();
  await figure.locator('[data-open-flowchart]').click();
  const stage = page.locator('#flowchart-viewer .flowchart-stage');
  await page.locator('#flowchart-viewer [data-zoom-in]').click();
  const before = await stage.evaluate(element => element.style.transform);
  const box = await page.locator('#flowchart-viewer .flowchart-viewport').boundingBox();
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ id: 1, x: box.x + box.width / 2, y: box.y + box.height / 2 }] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ id: 1, x: box.x + box.width / 2 + 45, y: box.y + box.height / 2 + 30 }] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  const after = await stage.evaluate(element => element.style.transform);
  expect(after).not.toBe(before);
  await cdp.detach();
  await page.locator('#flowchart-viewer [data-close-flowchart]').click();
});

test('blocked Mermaid import recovers after network restoration and retry', async ({ page }) => {
  test.setTimeout(120_000);
  const cdn = 'https://cdn.jsdelivr.net/npm/mermaid@**';
  const blockCdn = route => route.abort();
  await page.route(cdn, blockCdn);
  await page.goto(articles[0].path);
  const figure = page.locator('.knowledge-diagram').first();
  const error = figure.locator('.diagram-error');
  await expect(error).toContainText('তত্ত্বচিত্রটি লোড করা যায়নি');
  const retry = error.getByRole('button', { name: 'আবার চেষ্টা' });
  await expect(retry).toBeVisible();
  await expect(figure.locator('pre.mermaid')).toHaveCount(0);
  await expect(figure).not.toContainText('flowchart TD');
  await expect(figure.locator('svg')).toHaveCount(0);
  await expect(figure.locator('[data-open-flowchart]')).toBeDisabled();
  await page.unroute(cdn, blockCdn);
  let retryRequests = 0;
  await page.route(cdn, async route => {
    const url = route.request().url();
    if (url.includes('/mermaid.esm.min.mjs?retry=')) { retryRequests += 1; await new Promise(resolve => setTimeout(resolve, 300)); }
    await route.continue();
  });
  await retry.click();
  await expect(retry).toBeDisabled();
  await expect(figure).not.toContainText('flowchart TD');
  await expect(figure.locator('pre.mermaid:visible')).toHaveCount(0);
  await retry.evaluate(button => { button.click(); button.click(); });
  await expect(figure.locator('svg')).toBeVisible({ timeout: 60_000 });
  await expect(figure.locator('.diagram-error')).toHaveCount(0);
  await expect(figure.locator('[data-open-flowchart]')).toBeEnabled();
  await expect(figure.locator('svg .node')).toHaveCount(9);
  expect(retryRequests).toBe(1);
  await expect(figure.locator('svg')).toHaveCount(1);
  await figure.locator('[data-open-flowchart]').click();
  await expect(page.locator('#flowchart-viewer')).toHaveJSProperty('open', true);
  await expect(page.locator('#flowchart-viewer svg')).toBeVisible();
  await page.locator('#flowchart-viewer [data-close-flowchart]').click();
});

test('blocked nested Mermaid CDN dependency recovers after network restoration and retry', async ({ page }) => {
  test.setTimeout(120_000);
  await page.setViewportSize({ width: 390, height: 844 });
  const mainModule = 'https://cdn.jsdelivr.net/npm/mermaid@12.4.1/dist/mermaid.esm.min.mjs';
  let nestedFailureCount = 0;
  let blockNested = true;
  const cdn = 'https://cdn.jsdelivr.net/npm/**';
  const handler = async route => {
    const url = route.request().url();
    if (blockNested && url.startsWith('https://cdn.jsdelivr.net/npm/') && !url.startsWith(mainModule)) {
      nestedFailureCount += 1;
      await route.abort();
      return;
    }
    await route.continue();
  };
  await page.route(cdn, handler);
  await page.goto(articles.find(article => article.key === 'shiva-tattva-milk-curd-analogy').path);
  const figure = page.locator('.knowledge-diagram[data-mermaid-id="shiva-tattva-milk-curd-analogy"]');
  const error = figure.locator('.diagram-error');
  await expect(error).toContainText('তত্ত্বচিত্রটি লোড করা যায়নি');
  expect(nestedFailureCount).toBeGreaterThan(0);
  const retry = error.getByRole('button', { name: 'আবার চেষ্টা' });
  blockNested = false;
  await retry.click();
  await expect(figure.locator('svg')).toBeVisible({ timeout: 60_000 });
  await expect(figure.locator('.diagram-error')).toHaveCount(0);
  await expect(figure.locator('svg .edgeLabel')).toContainText(['বিশেষ প্রক্রিয়ায়', 'বিশেষ কার্যের জন্য']);
  await figure.locator('[data-open-flowchart]').click();
  await expect(page.locator('#flowchart-viewer')).toHaveJSProperty('open', true);
  const viewerSize = await page.locator('#flowchart-viewer .flowchart-shell').evaluate(element => ({ width: Math.round(element.getBoundingClientRect().width), height: Math.round(element.getBoundingClientRect().height) }));
  expect(viewerSize).toEqual({ width: 390, height: 844 });
  const screenshot = await page.locator('#flowchart-viewer .flowchart-shell').screenshot({ path: 'test-results/mermaid/shiva-tattva-viewer-mobile-390x844.png' });
  expect(screenshot.readUInt32BE(16)).toBe(390);
  expect(screenshot.readUInt32BE(20)).toBe(844);
  await page.locator('#flowchart-viewer [data-close-flowchart]').click();
});

test('homepage timeline tab renders the thirteen approved figures responsively and only once', async ({ page }) => {
  expect(timelineDiagrams).toHaveLength(13);
  for (const width of timelineWidths) {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
    await page.goto('/srimad_bhagavatam_bengali_explorer.html');
    const tab = page.getByRole('tab', { name: 'চরিত্র ও সময়রেখা' });
    await expect(tab).toHaveAttribute('aria-selected', 'false');
    const pagePanel = page.locator('#page-3');
    await expect(pagePanel.locator('.knowledge-diagram[data-mermaid-id^="timeline-"]')).toHaveCount(13);
    await expect(pagePanel.locator('.knowledge-diagram svg:visible')).toHaveCount(0);
    await tab.click();
    for (const diagram of timelineDiagrams) {
      const figure = pagePanel.locator(`.knowledge-diagram[data-mermaid-id="${diagram.id}"]`);
      await expect(figure.locator('svg')).toBeVisible({ timeout: 60_000 });
      await expect(figure.locator('.diagram-error')).toHaveCount(0);
      await expect(figure.locator('pre.mermaid')).toBeHidden();
      const rendered = await inlineDiagramGeometry(figure);
      expect(rendered.nodes).toHaveLength(diagram.expected.nodes);
      expect(rendered.edges).toHaveLength(diagram.expected.edges);
      expect(rendered.nodes.map(node => node.label)).toEqual(expect.arrayContaining(diagram.expected.labels));
      expect(Object.fromEntries(rendered.nodes.map(node => [node.label, node.tone]))).toEqual(diagram.tones);
      expect(rendered.edgeLabels).toEqual(expect.arrayContaining(diagram.expected.edgeLabels || []));
      expect(rendered.edges.filter(edge => edge.pattern === 'dotted')).toHaveLength(diagram.expected.dottedEdges || 0);
      expect(rendered.edges.filter(edge => edge.pattern === 'solid')).toHaveLength(diagram.expected.solidEdges || 0);
      expect(rendered.edges.filter(edge => edge.pattern === 'dotted' && !edge.dottedPattern), `${diagram.id} dotted edges must render as actual dashed strokes`).toHaveLength(0);
      const expectedEdges = expectedTimelineTopology[diagram.id];
      expect(expectedEdges, `${diagram.id} has an independent topology fixture`).toBeDefined();
      expect(rendered.edges.map(edge => expectedEdges.find(pair => edge.id.includes(`_${pair}_`))).filter(Boolean).sort()).toEqual([...expectedEdges].sort());
      expect(rendered.centered, `${diagram.id} should center when it fits`).toBe(rendered.fits);
      if (!rendered.fits) expect(rendered.startAligned, `${diagram.id} should start-align when oversized`).toBe(true);
      expect(rendered.leftAccessible, `${diagram.id} left edge should be accessible at scrollLeft=0`).toBe(true);
      expect(rendered.rightAccessible, `${diagram.id} right edge should be accessible at max scroll`).toBe(true);
      expect(rendered.atMaximum).toBe(true);
      expect(Math.min(...rendered.fontSizes), `${diagram.id} Bengali labels remain readable`).toBeGreaterThanOrEqual(14);
      expect(rendered.previewScrollWidth).toBeGreaterThanOrEqual(rendered.svgWidth - 1);
      expect(rendered.documentWidth).toBeLessThanOrEqual(rendered.clientWidth + 1);
      if (expectedTimelineDottedEdges[diagram.id]) {
        const expectedPairs = expectedTimelineDottedEdges[diagram.id];
        const edgeByPair = pair => rendered.edges.find(edge => edge.id.includes(`_${pair}_`));
        for (const pair of expectedPairs) {
          expect(edgeByPair(pair)?.pattern, `${diagram.id} ${pair} is dotted inline`).toBe('dotted');
          expect(edgeByPair(pair)?.dottedPattern, `${diagram.id} ${pair} has a nonzero repeating dash pattern inline`).toBe(true);
        }
        for (const edge of rendered.edges.filter(edge => !expectedPairs.some(pair => edge.id.includes(`_${pair}_`)))) {
          expect(edge.pattern, `${diagram.id} ${edge.id} remains solid inline`).toBe('solid');
          expect(edge.dottedPattern, `${diagram.id} ${edge.id} does not gain a dotted dash pattern inline`).toBe(false);
        }
      }
      await expect(figure.locator('svg')).toHaveCount(1);
    }
    if (width === 390 || width === 1280) {
      if (captureStepEightScreenshots) {
        const size = width === 390 ? 'mobile-390x844' : 'desktop-1280x900';
        const reviewFigures = [
          ['.timeline-content > h2', 'timeline-introduction'],
          ['timeline-puranic-time-hierarchy', 'puranic-time-hierarchy'],
          ['timeline-manu-family-branches', 'manu-family'],
          ['timeline-solar-lunar-dynasties', 'solar-lunar-dynasties'],
          ['timeline-krishna-contemporary-relationships', 'krishna-contemporary-characters'],
          ['timeline-pandava-parikshit-lineage', 'parikshit-genealogy'],
          ['timeline-narada-parikshit-teaching-lineage', 'bhagavatam-transmission'],
          ['.timeline-content table', 'character-reference-table'],
        ];
        for (const [selector, filename] of reviewFigures) {
          const figure = selector === '.timeline-content table'
            ? pagePanel.locator(selector).last()
            : selector.startsWith('.')
              ? pagePanel.locator(selector)
              : pagePanel.locator(`.knowledge-diagram[data-mermaid-id="${selector}"]`);
          await figure.scrollIntoViewIfNeeded();
          const screenshotPath = `docs/mermaid-review/step-08/${filename}-${size}.png`;
          fs.mkdirSync(path.dirname(screenshotPath), { recursive: true });
          const screenshot = await page.screenshot({ path: screenshotPath });
          expect(screenshot.readUInt32BE(16)).toBe(width);
          expect(screenshot.readUInt32BE(20)).toBe(width === 390 ? 844 : 900);
        }
      }
    }
    await page.getByRole('tab', { name: 'পরিচয়' }).click();
    await expect(pagePanel).toBeHidden();
    await tab.click();
    for (const diagram of timelineDiagrams) {
      await expect(pagePanel.locator(`.knowledge-diagram[data-mermaid-id="${diagram.id}"] svg`)).toHaveCount(1);
      await expect(pagePanel.locator(`.knowledge-diagram[data-mermaid-id="${diagram.id}"] .diagram-error`)).toHaveCount(0);
    }
  }
});

test('timeline diagrams remain aligned after resizing without reloading and direct section hashes activate the timeline', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/srimad_bhagavatam_bengali_explorer.html');
  await page.goto('/srimad_bhagavatam_bengali_explorer.html#timeline-section-onobvp');
  const tab = page.getByRole('tab', { name: 'চরিত্র ও সময়রেখা' });
  await expect(tab).toHaveAttribute('aria-selected', 'true');
  const panel = page.locator('#page-3');
  await expect(panel).toBeVisible();
  for (const diagram of timelineDiagrams) await expect(panel.locator(`.knowledge-diagram[data-mermaid-id="${diagram.id}"] svg`)).toBeVisible({ timeout: 60_000 });
  for (const width of [390, 320, 1440]) {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
    const result = await panel.locator('.knowledge-diagram[data-mermaid-id^="timeline-"]').evaluateAll(figures => figures.map(figure => {
      const preview = figure.querySelector('.mermaid');
      const svg = preview.querySelector('svg');
      const previewRect = preview.getBoundingClientRect();
      const svgRect = svg.getBoundingClientRect();
      const fits = svgRect.width <= preview.clientWidth + 2;
      return {
        fits,
        centered: fits && Math.abs((svgRect.left + svgRect.right) / 2 - (previewRect.left + previewRect.right) / 2) < 4,
        startAligned: !fits && Math.abs(svgRect.left - previewRect.left) < 2,
        documentWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
        fontSizes: [...svg.querySelectorAll('.node .nodeLabel')].map(node => Number.parseFloat(getComputedStyle(node).fontSize))
      };
    }));
    expect(result).toHaveLength(13);
    for (const [index, figure] of result.entries()) {
      expect(figure.centered, `${timelineDiagrams[index].id} centered at ${width}px`).toBe(figure.fits);
      if (!figure.fits) expect(figure.startAligned, `${timelineDiagrams[index].id} start aligned at ${width}px`).toBe(true);
      expect(figure.documentWidth).toBeLessThanOrEqual(figure.clientWidth + 1);
      expect(Math.min(...figure.fontSizes)).toBeGreaterThanOrEqual(14);
    }
  }
});

test('timeline further-reading links activate their matching homepage tabs', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/srimad_bhagavatam_bengali_explorer.html');
  const timelineTab = page.getByRole('tab', { name: 'চরিত্র ও সময়রেখা' });
  await timelineTab.click();
  const expectedLinks = [
    ['স্কন্ধভিত্তিক কথোপকথন', 'conversations-title'],
    ['তত্ত্বদর্শন', 'detailed-lessons-title'],
    ['জীবনদর্শন', 'shikha-title'],
    ['গল্প ও শিক্ষা', 'stories-title'],
  ];
  for (const [label, target] of expectedLinks) {
    await page.locator(`#page-3 .timeline-content a[href="#${target}"]`).click();
    await expect(page.getByRole('tab', { name: label })).toHaveAttribute('aria-selected', 'true');
    await timelineTab.click();
  }
});

test('all legacy timeline hashes resolve to their semantic headings and remain below the sticky header', async ({ page }) => {
  expect(legacyTimelineDestinations).toHaveLength(31);
  expect(new Set(legacyTimelineDestinations.map(([id]) => id)).size).toBe(31);
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.route('https://cdn.jsdelivr.net/**', route => route.abort());
  await page.goto('/srimad_bhagavatam_bengali_explorer.html#timeline-section-onobvp', { waitUntil: 'domcontentloaded' });
  await page.addStyleTag({ content: 'html { scroll-behavior: auto !important; }' });
  const mappings = await page.locator('#page-3 .timeline-content').evaluate((content, entries) => entries.map(([id, expectedHeading]) => {
    const matches = [...document.querySelectorAll('[id]')].filter(element => element.id === id);
    const anchor = matches[0];
    let heading = anchor && /^H[2-4]$/.test(anchor.tagName) ? anchor : anchor?.nextElementSibling;
    while (heading && !/^H[2-4]$/.test(heading.tagName)) heading = heading.nextElementSibling;
    return {
      id,
      matches: matches.length,
      headingText: heading?.textContent.replace(/\s+/g, ' ').trim() || null,
      accessibleHeading: Boolean(heading && content.contains(heading)),
      anchorScrollMargin: Number.parseFloat(getComputedStyle(anchor).scrollMarginTop),
      headingScrollMargin: Number.parseFloat(getComputedStyle(heading).scrollMarginTop),
      expectedHeading
    };
  }), legacyTimelineDestinations);
  expect(mappings).toHaveLength(31);
  for (const mapping of mappings) {
    expect(mapping.matches, `${mapping.id} resolves to one unique element`).toBe(1);
    expect(mapping.accessibleHeading, `${mapping.id} resolves to a heading in the timeline article`).toBe(true);
    expect(mapping.headingText, `${mapping.id} keeps its intended semantic destination`).toBe(mapping.expectedHeading);
    expect(mapping.anchorScrollMargin, `${mapping.id} has sticky-header clearance`).toBeGreaterThanOrEqual(52);
    expect(mapping.headingScrollMargin, `${mapping.id} destination heading has sticky-header clearance`).toBeGreaterThanOrEqual(52);
  }
  const tab = page.getByRole('tab', { name: 'চরিত্র ও সময়রেখা' });
  await expect(tab).toHaveAttribute('aria-selected', 'true');
  await page.getByRole('tab', { name: 'পরিচয়' }).click();
  await page.evaluate(() => { location.hash = '#timeline-section-qkq25h'; });
  await expect.poll(() => page.evaluate(() => location.hash)).toBe('#timeline-section-qkq25h');
  await expect(tab).toHaveAttribute('aria-selected', 'true');
  const lastHeading = page.locator('#timeline-section-qkq25h');
  const geometry = await lastHeading.evaluate(heading => ({
    top: heading.getBoundingClientRect().top,
    navBottom: document.querySelector('.tabs').getBoundingClientRect().bottom
  }));
  expect(geometry.top, 'Direct legacy-hash navigation keeps the destination below the sticky tabs').toBeGreaterThanOrEqual(geometry.navBottom - 2);
});

test('timeline tables remain responsive and contained at mobile and desktop widths', async ({ page }) => {
  for (const width of [390, 1280]) {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
    await page.route('https://cdn.jsdelivr.net/**', route => route.abort());
    await page.goto('/srimad_bhagavatam_bengali_explorer.html#timeline-section-1cdxjvm');
    const tables = page.locator('#page-3 .timeline-content');
    await expect(page.getByRole('tab', { name: 'চরিত্র ও সময়রেখা' })).toHaveAttribute('aria-selected', 'true');
    const yuga = tables.locator('.timeline-table--yuga');
    const manvantara = tables.locator('.timeline-table--manvantara');
    const characters = tables.locator('.timeline-table--character-reference');
    await expect(yuga).toHaveCount(1);
    await expect(manvantara).toHaveCount(1);
    await expect(characters).toHaveCount(1);
    for (const table of [yuga, manvantara]) {
      const sizes = await table.evaluate(element => ({
        width: element.getBoundingClientRect().width,
        wrapper: element.parentElement.getBoundingClientRect().width,
        scrollWidth: element.parentElement.scrollWidth,
        pageWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
        cellWidths: [...element.rows[0].cells].map(cell => cell.getBoundingClientRect().width)
      }));
      expect(sizes.width).toBeLessThanOrEqual(sizes.wrapper + 1);
      expect(sizes.scrollWidth).toBeLessThanOrEqual(sizes.wrapper + 1);
      expect(sizes.pageWidth).toBeLessThanOrEqual(sizes.clientWidth + 1);
      expect(sizes.cellWidths.every(cellWidth => cellWidth > 0)).toBe(true);
    }
    const reference = await characters.evaluate(table => {
      const wrapper = table.parentElement;
      const finalCell = table.rows[1].cells[table.rows[1].cells.length - 1];
      wrapper.scrollLeft = wrapper.scrollWidth;
      const wrapperRect = wrapper.getBoundingClientRect();
      const cellRect = finalCell.getBoundingClientRect();
      return {
        columns: table.rows[0].cells.length,
        rows: table.rows.length,
        maxScroll: wrapper.scrollWidth - wrapper.clientWidth,
        rightmostColumnVisible: cellRect.right <= wrapperRect.right + 1 && cellRect.left >= wrapperRect.left - 1,
        scriptureHeader: table.rows[0].cells[3].textContent.trim(),
        pageWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth
      };
    });
    expect(reference.columns).toBe(4);
    expect(reference.rows).toBe(36);
    if (width === 390) expect(reference.maxScroll).toBeGreaterThan(0);
    else expect(reference.rightmostColumnVisible).toBe(true);
    expect(reference.rightmostColumnVisible).toBe(true);
    expect(reference.scriptureHeader).toBe('শাস্ত্রীয় সূত্র');
    expect(reference.pageWidth).toBeLessThanOrEqual(reference.clientWidth + 1);
  }
});

test('introduction loads Mermaid while hidden timeline waits for activation and tab switching renders each figure once', async ({ page }) => {
  const modulePath = '/mermaid@12.4.1/dist/mermaid.esm.min.mjs';
  const moduleRequests = [];
  page.on('request', request => { if (request.url().includes(modulePath)) moduleRequests.push(request.url()); });
  let resolveModuleRequested;
  const moduleRequested = new Promise(resolve => { resolveModuleRequested = resolve; });
  await page.route(`https://cdn.jsdelivr.net/npm${modulePath}**`, async route => {
    resolveModuleRequested();
    await new Promise(resolve => setTimeout(resolve, 300));
    await route.continue();
  });
  await page.goto('/srimad_bhagavatam_bengali_explorer.html');
  await expect(page.getByRole('tab', { name: 'পরিচয়' })).toHaveAttribute('aria-selected', 'true');
  await moduleRequested;
  const hiddenTimelineFigures = page.locator('#page-3 .knowledge-diagram[data-mermaid-id^="timeline-"] svg');
  await expect(hiddenTimelineFigures).toHaveCount(0);
  for (const diagram of introductionDiagrams) {
    const figure = page.locator(`#page-0 .knowledge-diagram[data-mermaid-id="${diagram.id}"]`);
    await expect(figure.locator('svg')).toBeVisible();
    await expect(figure.locator('svg')).toHaveCount(1);
    await expect(figure.locator('.diagram-error')).toHaveCount(0);
  }
  expect(introductionDiagrams).toHaveLength(2);
  expect(moduleRequests).toHaveLength(1);

  const timelineTab = page.getByRole('tab', { name: 'চরিত্র ও সময়রেখা' });
  const introTab = page.getByRole('tab', { name: 'পরিচয়' });
  await timelineTab.click();
  await introTab.click();
  await timelineTab.click();
  for (const diagram of timelineDiagrams) {
    const target = page.locator(`#page-3 .knowledge-diagram[data-mermaid-id="${diagram.id}"]`);
    await expect(target.locator('svg')).toBeVisible({ timeout: 60_000 });
    await expect(target.locator('svg')).toHaveCount(1);
    await expect(target.locator('.diagram-error')).toHaveCount(0);
    await expect(target.locator('pre.mermaid[hidden]')).toHaveCount(0);
  }
  await expect(page.locator('#page-3 .knowledge-diagram[data-mermaid-id^="timeline-"] svg')).toHaveCount(timelineDiagrams.length);
  expect(moduleRequests).toHaveLength(1);
});

test('all thirteen timeline diagrams open, zoom, pan, fit and restore focus in the shared viewer', async ({ page }) => {
  for (const width of [390, 1280]) {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
    await page.goto('/srimad_bhagavatam_bengali_explorer.html');
    await page.getByRole('tab', { name: 'চরিত্র ও সময়রেখা' }).click();
    const viewer = page.locator('#flowchart-viewer');
    for (const diagram of timelineDiagrams) {
      const figure = page.locator(`#page-3 .knowledge-diagram[data-mermaid-id="${diagram.id}"]`);
      const opener = figure.locator('[data-open-flowchart]');
      if (!(await opener.isEnabled())) {
        const retry = figure.locator('.diagram-error button');
        if (await retry.isVisible().catch(() => false)) {
          await retry.click();
        }
      }
      await expect(opener).toBeEnabled();
      await opener.click();
      await expect(viewer).toHaveJSProperty('open', true);
      const expanded = viewer.locator('svg');
      await expect(expanded).toHaveCount(1);
      const labels = await expanded.locator('.node .nodeLabel').allTextContents();
      expect(labels.map(label => label.replace(/\s+/g, ' ').trim())).toEqual(expect.arrayContaining(diagram.expected.labels));
      const tones = await expanded.locator('.node').evaluateAll(nodes => Object.fromEntries(nodes.map(node => [node.querySelector('.nodeLabel')?.textContent.replace(/\s+/g, ' ').trim(), node.getAttribute('data-tone')])));
      expect(tones).toEqual(diagram.tones);
      const edgeIds = await expanded.locator('.edgePaths path').evaluateAll(paths => paths.map(path => path.id));
      await expect(expanded.locator('.edgePaths path')).toHaveCount(diagram.expected.edges);
      const expectedEdges = expectedTimelineTopology[diagram.id];
      expect(edgeIds.map(id => expectedEdges.find(pair => id.includes(`_${pair}_`))).filter(Boolean).sort()).toEqual([...expectedEdges].sort());
      if (diagram.expected.edgeLabels?.length) await expect(expanded.locator('.edgeLabel')).toContainText(diagram.expected.edgeLabels);
      const expandedDotted = await expanded.locator('.edgePaths path').evaluateAll(paths => paths.filter(path => path.classList.contains('edge-pattern-dotted')).map(path => ({ id: path.id, dash: getComputedStyle(path).strokeDasharray })));
      expect(expandedDotted).toHaveLength(diagram.expected.dottedEdges || 0);
      for (const edge of expandedDotted) expect(hasNonzeroDottedStroke(edge.dash), `${diagram.id} ${edge.id} expanded dotted stroke uses a nonzero repeating dash pattern`).toBe(true);
      const expandedSolid = await expanded.locator('.edgePaths path').evaluateAll(paths => paths.filter(path => path.classList.contains('edge-pattern-solid') && !path.classList.contains('edge-pattern-dotted')).map(path => getComputedStyle(path).strokeDasharray));
      expect(expandedSolid, `${diagram.id} solid SVG path count`).toHaveLength(diagram.expected.solidEdges || 0);
      for (const dash of expandedSolid) {
        expect(hasNonzeroDottedStroke(dash), `${diagram.id} ordinary connector must not use a dotted stroke`).toBe(false);
      }
      if (expectedTimelineDottedEdges[diagram.id]) {
        const expectedPairs = expectedTimelineDottedEdges[diagram.id];
        const edges = await expanded.locator('.edgePaths path').evaluateAll(paths => paths.map(path => ({
          id: path.id,
          dotted: path.classList.contains('edge-pattern-dotted'),
          solid: path.classList.contains('edge-pattern-solid'),
          dash: getComputedStyle(path).strokeDasharray
        })));
        for (const pair of expectedPairs) {
          const edge = edges.find(candidate => candidate.id.includes(`_${pair}_`));
          expect(edge?.dotted, `${diagram.id} ${pair} remains dotted in the viewer`).toBe(true);
          expect(hasNonzeroDottedStroke(edge?.dash), `${diagram.id} ${pair} keeps its real dash pattern in the viewer`).toBe(true);
        }
        for (const edge of edges.filter(candidate => !expectedPairs.some(pair => candidate.id.includes(`_${pair}_`)))) {
          expect(edge.solid, `${diagram.id} ${edge.id} remains solid in the viewer`).toBe(true);
          expect(hasNonzeroDottedStroke(edge.dash), `${diagram.id} ${edge.id} does not become dotted in the viewer`).toBe(false);
        }
      }
      const svgIdsUnique = await page.locator('#page-3 svg, #flowchart-viewer svg').evaluateAll(svgs => {
        const ids = svgs.flatMap(svg => [svg, ...svg.querySelectorAll('[id]')].map(element => element.id).filter(Boolean));
        return new Set(ids).size === ids.length;
      });
      expect(svgIdsUnique).toBe(true);
      const stage = viewer.locator('.flowchart-stage');
      const fitted = await stage.evaluate(element => element.style.transform);
      await viewer.getByRole('button', { name: 'চিত্র বড় করুন' }).click();
      const zoomed = await stage.evaluate(element => element.style.transform);
      expect(zoomed).not.toBe(fitted);
      await pageMouseDrag(page, viewer, 24, 18);
      const panned = await stage.evaluate(element => element.style.transform);
      if (width === 390 && diagram.id === 'timeline-puranic-time-hierarchy') expect(panned).not.toBe(zoomed);
      await viewer.getByRole('button', { name: 'পুরো চিত্র' }).click();
      const reset = await stage.evaluate(element => element.style.transform);
      expect(reset).not.toBe(panned);
      if (captureStepEightScreenshots && width === 390 && diagram.id === 'timeline-puranic-time-hierarchy') {
        const screenshotPath = 'docs/mermaid-review/step-08/puranic-time-viewer-mobile-390x844.png';
        fs.mkdirSync(path.dirname(screenshotPath), { recursive: true });
        const screenshot = await viewer.locator('.flowchart-shell').screenshot({ path: screenshotPath });
        expect(screenshot.readUInt32BE(16)).toBe(390);
        expect(screenshot.readUInt32BE(20)).toBe(844);
      }
      await viewer.getByRole('button', { name: 'বন্ধ করুন' }).click();
      await expect(viewer).not.toHaveJSProperty('open', true);
      await expect(viewer.locator('svg')).toHaveCount(0);
      await expect(page.locator('#page-3 .knowledge-diagram svg')).toHaveCount(13);
      await expect(opener).toBeFocused();
    }
  }
});

test('mobile viewer keeps timeline outer branches and lower nodes fully reachable', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/srimad_bhagavatam_bengali_explorer.html');
  await page.getByRole('tab', { name: 'চরিত্র ও সময়রেখা' }).click();
  const viewer = page.locator('#flowchart-viewer');
  const cases = [
    { id: 'timeline-jaya-vijaya-prahlada', labels: ['হিরণ্যাক্ষ', 'প্রহ্লাদ মহারাজ'] },
    { id: 'timeline-puranic-time-hierarchy', labels: ['সত্যযুগ', 'কলিযুগ'] },
    { id: 'timeline-pandava-parikshit-lineage', labels: ['যুধিষ্ঠির', 'জনমেজয়'] },
    { id: 'timeline-solar-lunar-dynasties', labels: ['সূর্যবংশ', 'চন্দ্রবংশ', 'শ্রীরামচন্দ্র', 'শ্রীকৃষ্ণ', 'পাণ্ডবগণ'] },
    { id: 'timeline-krishna-contemporary-relationships', labels: ['বসুদেব ও দেবকী', 'গোপবালক ও ব্রজগোপীগণ', 'কুন্তী ও পাণ্ডবগণ', 'মৈত্রেয় মুনি'] }
  ];
  for (const { id, labels } of cases) {
    const figure = page.locator(`#page-3 .knowledge-diagram[data-mermaid-id="${id}"]`);
    await figure.locator('[data-open-flowchart]').click();
    await expect(viewer).toHaveJSProperty('open', true);
    for (const label of labels) {
      await viewer.getByRole('button', { name: 'পুরো চিত্র' }).click();
      const readable = await zoomForReadableLabels(viewer, [label], 0.85);
      expect(readable.scale).toBeGreaterThanOrEqual(0.85);
      const geometry = await panLabelsFullyIntoView(page, viewer, [label]);
      expect(geometry.measurements[0].missing, `${label} should exist in ${id}`).toBeFalsy();
      expect(geometry.measurements[0].completeNodeInsideViewer, `${label} full node should be reachable in ${id}`).toBe(true);
      expect(geometry.measurements[0].labelInsideNode, `${label} should remain inside its node`).toBe(true);
      expect(geometry.measurements[0].labelFitsViewer, `${label} should be readable in the viewer`).toBe(true);
    }
    await viewer.getByRole('button', { name: 'বন্ধ করুন' }).click();
    await expect(viewer.locator('svg')).toHaveCount(0);
    await expect(figure.locator('svg')).toHaveCount(1);
  }
});

test('GitHub Pages index copy includes the timeline diagrams and shared viewer', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/index.html');
  await expect(page).toHaveTitle(/শ্রীমদ্ভাগবত মহাপুরাণ/);
  await page.getByRole('tab', { name: 'চরিত্র ও সময়রেখা' }).click();
  await expect(page.locator('#page-3 .knowledge-diagram[data-mermaid-id^="timeline-"]')).toHaveCount(13);
  await expect(page.locator('#flowchart-viewer')).toHaveCount(1);
  await expect(page.locator('#diagram-viewer')).toHaveCount(1);
  await expect(page.locator('#page-3 .knowledge-diagram svg')).toHaveCount(13);
});

test('approved conversation article preserves its sections, semantic anchors and responsive diagrams', async ({ page }) => {
  expect(conversationDiagrams).toHaveLength(7);
  for (const width of timelineWidths) {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
    await page.goto('/srimad_bhagavatam_bengali_explorer.html');
    const panel = page.locator('#page-2');
    await expect(panel.locator('.knowledge-diagram')).toHaveCount(7);
    await expect(panel.locator('.knowledge-diagram svg:visible')).toHaveCount(0);
    await page.getByRole('tab', { name: 'স্কন্ধভিত্তিক কথোপকথন' }).click();
    await expect(panel.locator('.conversation-entry-heading')).toHaveCount(26);
    await expect(panel.locator('.conversation-skandha-heading')).toHaveCount(12);
    await expect(panel.locator('.skandha-links.skandha-step')).toHaveCount(12);
    await expect(panel.locator('.conversation-scripture-figure')).toHaveCount(8);
    await expect(panel.locator('.conversation-question-label')).toContainText('পরীক্ষিতের জিজ্ঞাসার সারমর্ম');
    const decorativeQuoteMarks = await panel.locator('.conversation-content blockquote').evaluateAll(blockquotes => blockquotes.map(quote => getComputedStyle(quote, '::before').content));
    expect(decorativeQuoteMarks.every(content => content === 'none' || content === 'normal')).toBe(true);
    for (const diagram of conversationDiagrams) {
      const figure = panel.locator(`.knowledge-diagram[data-mermaid-id="${diagram.id}"]`);
      await expect(figure.locator('svg')).toBeVisible({ timeout: 60_000 });
      await expect(figure.locator('pre.mermaid')).toBeHidden();
      const result = await figure.evaluate(element => {
        const svg = element.querySelector('svg');
        const nodes = [...svg.querySelectorAll('.node')].map(node => ({
          label: node.querySelector('.nodeLabel')?.textContent.replace(/\s+/g, ' ').trim(),
          tone: node.getAttribute('data-tone'),
        }));
        return { nodes };
      });
      const geometry = await inlineDiagramGeometry(figure);
      expect(result.nodes).toHaveLength(diagram.expected.nodes);
      expect(result.nodes.map(node => node.label)).toEqual(expect.arrayContaining(diagram.expected.labels));
      expect(Object.fromEntries(result.nodes.map(node => [node.label, node.tone]))).toEqual(diagram.tones);
      expect(geometry.edges).toHaveLength(diagram.expected.edges);
      expect(geometry.edges.filter(edge => edge.pattern === 'dotted')).toHaveLength(diagram.expected.dottedEdges);
      expect(geometry.centered, `${diagram.id} centers when it fits at ${width}px`).toBe(geometry.fits);
      if (!geometry.fits) expect(geometry.startAligned, `${diagram.id} start-aligns when oversized at ${width}px`).toBe(true);
      expect(geometry.leftAccessible, `${diagram.id} left boundary is reachable at ${width}px`).toBe(true);
      expect(geometry.rightAccessible, `${diagram.id} right boundary is reachable at ${width}px`).toBe(true);
      expect(geometry.atMaximum).toBe(true);
      expect(geometry.negativeOverflow, `${diagram.id} does not expose inaccessible negative overflow`).toBeLessThanOrEqual(1);
      expect(geometry.previewScrollWidth).toBeGreaterThanOrEqual(geometry.svgWidth - 1);
      expect(Math.min(...geometry.fontSizes), `${diagram.id} Bengali labels remain readable`).toBeGreaterThanOrEqual(14);
      expect(geometry.documentWidth, `${diagram.id} does not cause page-level horizontal overflow`).toBeLessThanOrEqual(geometry.clientWidth + 1);
      if (diagram.id === 'conversations-spiritual-teachings-synthesis') expectSynthesisEdgePatterns(geometry.edges, `inline ${width}px`);
      await expect(figure.locator('.diagram-expand')).toBeEnabled();
    }
    const duplicateIds = await panel.locator('svg [id]').evaluateAll(elements => {
      const ids = elements.map(element => element.id);
      return ids.length === new Set(ids).size;
    });
    expect(duplicateIds).toBe(true);
  }
});

test('conversation and timeline Mermaid tabs render together without stale SVGs or duplicate IDs', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/srimad_bhagavatam_bengali_explorer.html');
  const conversationTab = page.getByRole('tab', { name: 'স্কন্ধভিত্তিক কথোপকথন' });
  const timelineTab = page.getByRole('tab', { name: 'চরিত্র ও সময়রেখা' });
  const conversationPanel = page.locator('#page-2');
  const timelinePanel = page.locator('#page-3');
  await conversationTab.click();
  for (const diagram of conversationDiagrams) {
    await expect(conversationPanel.locator(`.knowledge-diagram[data-mermaid-id="${diagram.id}"] svg`)).toHaveCount(1, { timeout: 60_000 });
  }
  await timelineTab.click();
  for (const diagram of timelineDiagrams) {
    await expect(timelinePanel.locator(`.knowledge-diagram[data-mermaid-id="${diagram.id}"] svg`)).toHaveCount(1, { timeout: 60_000 });
  }
  await conversationTab.click();
  await timelineTab.click();
  for (const [panel, diagrams] of [[conversationPanel, conversationDiagrams], [timelinePanel, timelineDiagrams]]) {
    for (const diagram of diagrams) {
      const figure = panel.locator(`.knowledge-diagram[data-mermaid-id="${diagram.id}"]`);
      await expect(figure.locator('svg')).toHaveCount(1);
      await expect(figure.locator('.diagram-error')).toHaveCount(0);
    }
  }
  const idAudit = await page.locator('#page-2, #page-3').evaluateAll(panels => {
    const svgs = panels.flatMap(panel => [...panel.querySelectorAll('.knowledge-diagram svg')]);
    const ids = svgs.flatMap(svg => [svg, ...svg.querySelectorAll('[id]')].map(element => element.id).filter(Boolean));
    return { svgCount: svgs.length, idCount: ids.length, unique: ids.length === new Set(ids).size };
  });
  expect(idAudit).toEqual({ svgCount: 20, idCount: expect.any(Number), unique: true });

  const viewer = page.locator('#flowchart-viewer');
  const conversationOpener = conversationPanel.locator('.knowledge-diagram[data-mermaid-id="conversations-bhagavatam-narrative-overview"] [data-open-flowchart]');
  await conversationTab.click();
  await conversationOpener.scrollIntoViewIfNeeded();
  await conversationOpener.focus();
  await conversationOpener.click();
  await expect(viewer).toHaveJSProperty('open', true);
  await expect(viewer.locator('.flowchart-stage svg')).toContainText('নৈমিষারণ্য — শৌনকাদি ঋষিগণ');
  await expect(viewer.locator('.flowchart-stage svg')).not.toContainText('স্বায়ম্ভুব মনু ও শতরূপা');
  await viewer.getByRole('button', { name: 'বন্ধ করুন' }).click();
  await expect(conversationOpener).toBeFocused();

  const timelineOpener = timelinePanel.locator('.knowledge-diagram[data-mermaid-id="timeline-manu-family-branches"] [data-open-flowchart]');
  await timelineTab.click();
  await timelineOpener.scrollIntoViewIfNeeded();
  await timelineOpener.focus();
  await timelineOpener.click();
  await expect(viewer).toHaveJSProperty('open', true);
  await expect(viewer.locator('.flowchart-stage svg')).toContainText('স্বায়ম্ভুব মনু ও শতরূপা');
  await expect(viewer.locator('.flowchart-stage svg')).not.toContainText('নৈমিষারণ্য — শৌনকাদি ঋষিগণ');
  await viewer.getByRole('button', { name: 'বন্ধ করুন' }).click();
  await expect(timelineOpener).toBeFocused();
});

test('each conversation figure opens in the shared viewer at phone and desktop widths', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/srimad_bhagavatam_bengali_explorer.html');
  await page.getByRole('tab', { name: 'স্কন্ধভিত্তিক কথোপকথন' }).click();
  const panel = page.locator('#page-2');
  const viewer = page.locator('#flowchart-viewer');
  for (const width of [390, 1280]) {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
    for (const diagram of conversationDiagrams) {
      const figure = panel.locator(`.knowledge-diagram[data-mermaid-id="${diagram.id}"]`);
      const opener = figure.locator('[data-open-flowchart]');
      await opener.scrollIntoViewIfNeeded();
      await opener.focus();
      await opener.click();
      await expect(viewer).toHaveJSProperty('open', true);
      const svg = viewer.locator('.flowchart-stage svg');
      await expect(svg).toBeVisible();
      const content = await svg.evaluate(element => element.textContent.replace(/\s+/g, ' '));
      for (const label of diagram.expected.labels) expect(content).toContain(label);
      await expect(svg.locator('.node')).toHaveCount(diagram.expected.nodes);
      await expect(svg.locator('.edgePaths path')).toHaveCount(diagram.expected.edges);
      if (diagram.id === 'conversations-spiritual-teachings-synthesis') {
        const renderedEdges = await svg.evaluate(element => [...element.querySelectorAll('.edgePaths path')].map(edge => {
          const dash = getComputedStyle(edge).strokeDasharray;
          const dashValues = (dash && dash !== 'none' ? dash : '').split(/[\s,]+/).map(Number.parseFloat).filter(value => Number.isFinite(value) && value > 0);
          const dottedPattern = dashValues.length >= 5 && dashValues.slice(0, -1).every((value, index, pattern) => Math.abs(value - pattern[index % 2]) < 0.01);
          return { id: edge.id, pattern: edge.classList.contains('edge-pattern-dotted') ? 'dotted' : 'solid', dottedPattern, dashValues };
        }));
        expectSynthesisEdgePatterns(renderedEdges, `expanded viewer ${width}px`);
      }
      const beforeZoom = await viewer.locator('.flowchart-stage').evaluate(element => getComputedStyle(element).transform);
      await viewer.getByRole('button', { name: 'চিত্র বড় করুন' }).click();
      const afterZoom = await viewer.locator('.flowchart-stage').evaluate(element => getComputedStyle(element).transform);
      expect(afterZoom).not.toBe(beforeZoom);
      await viewer.getByRole('button', { name: 'পুরো চিত্র' }).click();
      await expect(viewer.locator('.flowchart-stage svg')).toBeVisible();
      if (width === 390 && diagram.id === 'conversations-spiritual-teachings-synthesis') {
        const positions = await diagramLabelGeometry(viewer, diagram.expected.labels);
        const branches = positions.measurements.filter(item => diagram.expected.labels.slice(1, -1).includes(item.label));
        const leftmost = branches.reduce((left, item) => item.node.left < left.node.left ? item : left);
        const rightmost = branches.reduce((right, item) => item.node.left > right.node.left ? item : right);
        for (const label of [leftmost.label, rightmost.label, diagram.expected.labels.at(-1)]) {
          await viewer.getByRole('button', { name: 'পুরো চিত্র' }).click();
          await zoomForReadableLabels(viewer, [label], 0.85);
          const geometry = await panLabelsFullyIntoView(page, viewer, [label]);
          expect(geometry.measurements[0].completeNodeInsideViewer, `${label} node is fully reachable in the mobile viewer`).toBe(true);
          expect(geometry.measurements[0].labelInsideNode, `${label} is fully readable in the mobile viewer`).toBe(true);
        }
      }
      await viewer.getByRole('button', { name: 'বন্ধ করুন' }).click();
      await expect(viewer).not.toHaveJSProperty('open', true);
      await expect(opener).toBeFocused();
    }
  }
});

test('conversation navigation supports all legacy anchors and Eleventh-Skandha order', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/srimad_bhagavatam_bengali_explorer.html#conversations-section-m7oexv');
  const tab = page.getByRole('tab', { name: 'স্কন্ধভিত্তিক কথোপকথন' });
  await expect(tab).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('#conversations-entry-24')).toBeVisible();
  await expect(page.locator('#conversations-section-m7oexv')).toBeAttached();
  const eleventh = page.locator('#page-2 .skandha-links.skandha-step[aria-label="একাদশ স্কন্ধ থেকে অন্য অংশে যান"]');
  await expect(eleventh.locator('a[rel="prev"]')).toHaveAttribute('href', '#conversations-skandha-10');
  await expect(eleventh.locator('a[rel="next"]')).toHaveAttribute('href', '#conversations-skandha-12');
  const desktopSearch = page.locator('#page-2 .desktop-toc [data-search="2"]');
  await desktopSearch.fill('চতুঃশ্লোকী');
  await expect(page.locator('#page-2 .desktop-toc a[href="#conversations-entry-05"]')).toBeVisible();
  await desktopSearch.fill('');
  await page.locator('#page-2 .skandha-links.skandha-step[aria-label="দ্বিতীয় স্কন্ধ থেকে অন্য অংশে যান"] a[rel="next"]').click();
  await expect(page).toHaveURL(/#conversations-skandha-03$/);
  await expect(page.locator('#conversations-skandha-03')).toBeVisible();
});

test('Step 07 mobile and desktop review screenshots use the declared viewport dimensions', async ({ page }) => {
  test.skip(!reviewScreenshotCapture, 'Set MERMAID_REVIEW_SCREENSHOTS=1 to update curated review captures');
  const fs = require('node:fs');
  const path = require('node:path');
  const outputDirectory = path.join(__dirname, '..', 'docs', 'mermaid-review', 'step-07');
  fs.mkdirSync(outputDirectory, { recursive: true });
  for (const width of [390, 1280]) {
    const height = width === 390 ? 844 : 900;
    await page.setViewportSize({ width, height });
    await page.goto('/srimad_bhagavatam_bengali_explorer.html');
    await page.getByRole('tab', { name: 'স্কন্ধভিত্তিক কথোপকথন' }).click();
    await expect(page.locator('#page-2 .knowledge-diagram svg')).toHaveCount(7);
    const size = `${width}x${height}`;
    expectPngDimensions(await page.screenshot({ path: path.join(outputDirectory, `conversation-introduction-${size}.png`) }), width, height);
    for (const [selector, name] of [
      ['#conversations-entry-01', 'conversation-entry-01'],
      ['#page-2 .conversation-scripture-figure', 'scripture-block'],
    ]) {
      await page.locator(selector).first().scrollIntoViewIfNeeded();
      expectPngDimensions(await page.screenshot({ path: path.join(outputDirectory, `${name}-${size}.png`) }), width, height);
    }
    for (const [id, name] of [
      ['conversations-bhagavatam-narrative-overview', 'main-narrative-overview'],
      ['conversations-vidura-maitreya-kapila', 'skandha-3-narrative'],
      ['conversations-uddhava-vraja-prema', 'uddhava-vrindavan'],
      ['conversations-spiritual-teachings-synthesis', 'spiritual-synthesis'],
    ]) {
      const figure = page.locator(`#page-2 [data-mermaid-id="${id}"]`);
      await figure.scrollIntoViewIfNeeded();
      expectPngDimensions(await page.screenshot({ path: path.join(outputDirectory, `${name}-${size}.png`) }), width, height);
    }
    if (width === 390) {
      const opener = page.locator('#page-2 [data-mermaid-id="conversations-spiritual-teachings-synthesis"] [data-open-flowchart]');
      await opener.click();
      await expect(page.locator('#flowchart-viewer svg')).toBeVisible();
      expectPngDimensions(await page.locator('#flowchart-viewer .flowchart-shell').screenshot({ path: path.join(outputDirectory, 'spiritual-synthesis-viewer-390x844.png') }), 390, 844);
      await page.locator('#flowchart-viewer [data-close-flowchart]').click();
    }
  }
});

test('legacy custom diagram viewer remains as an unused independent compatibility shell', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/srimad_bhagavatam_bengali_explorer.html');
  await page.getByRole('tab', { name: 'স্কন্ধভিত্তিক কথোপকথন' }).click();
  const legacyViewer = page.locator('#diagram-viewer');
  await expect(legacyViewer).toHaveCount(1);
  await expect(page.locator('#page-2 [data-open-diagram-viewer]')).toHaveCount(0);
  await expect(legacyViewer).not.toHaveJSProperty('open', true);
  const mermaidOpener = page.locator('#page-2 [data-mermaid-id="conversations-bhagavatam-narrative-overview"] [data-open-flowchart]');
  await mermaidOpener.click();
  await expect(page.locator('#flowchart-viewer')).toHaveJSProperty('open', true);
  await expect(page.locator('#flowchart-viewer svg')).toBeVisible();
  await page.locator('#flowchart-viewer [data-close-flowchart]').click();
  await expect(mermaidOpener).toBeFocused();
});

test('article return links preserve browser back and forward navigation', async ({ page }) => {
  await page.goto(articles[0].path);
  await page.locator('.article-topbar a[href*="srimad_bhagavatam_bengali_explorer.html"]').first().click();
  await expect(page).toHaveURL(/srimad_bhagavatam_bengali_explorer\.html#detailed-lessons-title/);
  await page.goBack();
  await expect(page).toHaveURL(/articles\/chotushloki-bhagavat\.html/);
  await page.goForward();
  await expect(page).toHaveURL(/srimad_bhagavatam_bengali_explorer\.html#detailed-lessons-title/);
});
