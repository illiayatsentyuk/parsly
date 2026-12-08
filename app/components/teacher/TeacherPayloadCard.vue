<script setup lang="ts">
import { QR_CAPACITY_BYTES, QR_DENSE_BYTES, type QrCodeSvg } from "~/utils/parsly/qr-code";
import type { EncodedTask } from "~/utils/parsly/task-codec";

const props = defineProps<{
  encoded: EncodedTask;
  qr: QrCodeSvg | null;
  rows: Array<{ term: string; value: string }>;
}>();

const emit = defineEmits<{
  edit: [];
  newTask: [];
}>();

const sizeLabel = computed(() => {
  const bytes = props.encoded.byteLength;
  if (!props.qr) {
    return `${bytes} байт — забагато для одного QR, скоротіть умову`;
  }
  const { version, moduleCount } = props.qr;
  return `${bytes} з ${QR_CAPACITY_BYTES} байт · версія QR ${version} (${moduleCount}×${moduleCount})`;
});

function truncate(text: string, maxLength: number): string {
  return text.length > maxLength ? `${text.slice(0, maxLength)}…` : text;
}

const payloadPreview = computed(() => {
  const { payload } = props.encoded;
  return [
    "PARSLY:1:{",
    '  "v": 1,',
    `  "t": "${truncate(payload.t, 34)}",`,
    `  "d": "${truncate(payload.d, 34)}",`,
    `  "b": ["${truncate(payload.b[0] ?? "", 18)}", "${truncate(payload.b[1] ?? "", 18)}", …],`,
    `  "o": { "i": ${payload.o.i}, "w": ${payload.o.w}, "n": ${payload.o.n} },`,
    `  "s": "${payload.s}",`,
    `  "a": "${truncate(payload.a, 30)}"`,
    "}",
  ].join("\n");
});

const securityNote = computed(() =>
  props.encoded.payload.o.w === 1
    ? "Правильного порядку немає у відкритому вигляді: застосунок учня розшифровує його лише під час перевірки. Код читає тільки сканер Parsly."
    : "У коді немає самої відповіді — лише її хеш. Підглянути розв’язок неможливо, але й підказати конкретні рядки теж.",
);
</script>

<template>
  <AppCard as="section" aria-labelledby="payload-title" class="teacher-payload-card">
    <h2 id="payload-title" class="teacher-payload-card__title">Що зашифровано в коді</h2>
    <dl class="teacher-payload-card__list">
      <template v-for="row in props.rows" :key="row.term">
        <dt class="teacher-payload-card__term">{{ row.term }}</dt>
        <dd class="teacher-payload-card__value">{{ row.value }}</dd>
      </template>
    </dl>
    <AppProgressBar
      label="Обсяг коду"
      :value="props.encoded.byteLength"
      :max="QR_CAPACITY_BYTES"
      :value-text="sizeLabel"
      :tone="props.encoded.byteLength > QR_DENSE_BYTES ? 'accent' : 'primary'"
    />
    <pre class="teacher-payload-card__payload">{{ payloadPreview }}</pre>
    <AppAlert tone="info">{{ securityNote }}</AppAlert>
    <AppActions divided>
      <AppButton variant="secondary" @click="emit('edit')">Редагувати задачу</AppButton>
      <AppButton variant="ghost" @click="emit('newTask')">Нова задача</AppButton>
    </AppActions>
  </AppCard>
</template>

<style lang="scss" scoped>
.teacher-payload-card {
  &__title {
    font-size: var(--text-lg);
  }

  &__list {
    display: grid;
    grid-template-columns: minmax(0, 150px) minmax(0, 1fr);
    gap: var(--space-3) var(--space-4);
    font-size: var(--text-sm);

    @include media-down($md) {
      grid-template-columns: 1fr;
      row-gap: 2px;
    }
  }

  &__term {
    color: var(--color-text-muted);
  }

  &__value {
    font-weight: 500;

    @include media-down($md) {
      margin-bottom: 10px;
    }
  }

  &__payload {
    padding: var(--space-4);
    overflow-x: auto;
    border-radius: var(--radius-md);
    background: var(--color-text);
    color: var(--color-code-text);
    font-size: var(--text-xs);
    line-height: var(--leading-code);
  }
}
</style>
