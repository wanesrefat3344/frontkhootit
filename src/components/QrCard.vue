<script setup>
import { ref, watchEffect } from 'vue'
import QRCode from 'qrcode'
import { t } from '../i18n'
import { DEMO } from '../services/socket'
const props = defineProps({ url: String })
const src = ref(''), note = ref(''), dlg = ref(null)
const local = ['localhost', '127.0.0.1'].includes(location.hostname)
watchEffect(async () => (src.value = await QRCode.toDataURL(props.url, { width: 1024, margin: 4 })))
async function copy() {
  try { await navigator.clipboard.writeText(props.url); note.value = t('تم نسخ الرابط', 'Link copied') }
  catch { note.value = t('تعذر النسخ، انسخ الرابط يدويًا', 'Copy failed. Copy the link manually') }
}
async function share() {
  if (!navigator.share) return copy()
  try { await navigator.share({ url: props.url }) } catch { /* closed by user */ }
}
</script>
<template>
  <div class="card grid gap-3 justify-items-center">
    <p class="font-black">{{ t('افتح الكاميرا وامسح الكود للانضمام', 'Scan with your camera to join') }}</p>
    <img v-if="src" :src="src" alt="QR" class="qr">
    <div class="flex flex-wrap gap-2 justify-center">
      <button class="btn ghost" @click="dlg.showModal()">{{ t('تكبير', 'Enlarge') }}</button>
      <a class="btn ghost" :href="src" download="quiz-qr.png">{{ t('تنزيل', 'Download') }}</a>
      <button class="btn ghost" @click="copy">{{ t('نسخ الرابط', 'Copy link') }}</button>
      <button class="btn ghost" @click="share">{{ t('مشاركة', 'Share') }}</button>
    </div>
    <a :href="url" target="_blank" class="underline break-all text-sm" dir="ltr">{{ url }}</a>
    <p role="status">{{ note }}</p>
    <p v-if="DEMO || local" class="err">{{ t('هذا الرابط يعمل على هذا الجهاز فقط (وضع تجريبي أو محلي)', 'This link only works on this device (demo or local mode)') }}</p>
    <dialog ref="dlg" class="qr-dialog" @click="dlg.close()"><img :src="src" alt="QR"></dialog>
  </div>
</template>
