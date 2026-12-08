<script setup lang="ts">
import { DEMO_TASK_QR_TEXT } from "~/utils/parsly/samples";

definePageMeta({ layout: "student" });
useSeoMeta({ title: "Parsly — учень" });

const session = useStudentSession();
const {
  screen,
  cameraError,
  task,
  source,
  firstName,
  lastName,
  hasNameError,
  fullName,
  order,
  selectedBlock,
  marks,
  tries,
  attemptsLeft,
} = session;

const hasLinkError = ref(false);

function openLink(link: string) {
  hasLinkError.value = !session.openFromInput(link, "link");
}

function openDemo() {
  session.openFromInput(DEMO_TASK_QR_TEXT, "qr");
}

// A shared link carries the task in the URL fragment, which only the browser sees.
onMounted(() => {
  session.restoreName();
  const { hash } = window.location;
  if (!hash.includes("t=")) {
    return;
  }
  if (!session.openFromInput(hash, "link")) {
    screen.value = "invalid";
  }
  history.replaceState(null, "", window.location.pathname);
});
</script>

<template>
  <div class="student-page">
    <StudentAskScreen
      v-if="screen === 'ask'"
      v-model:link-error="hasLinkError"
      @start-camera="session.startScanning"
      @open-link="openLink"
    />
    <StudentCameraScreen
      v-else-if="screen === 'scan' || screen === 'decoding'"
      :state="screen === 'decoding' ? 'found' : 'scanning'"
      @detected="session.handleScanned"
      @error="session.handleCameraError"
      @close="session.stopScanning"
    />
    <StudentDeniedScreen
      v-else-if="screen === 'denied'"
      :kind="cameraError"
      @retry="session.startScanning"
      @open-demo="openDemo"
    />
    <StudentInvalidScreen v-else-if="screen === 'invalid'" @retry="session.startScanning" />
    <template v-else-if="task">
      <StudentIntroScreen
        v-if="screen === 'intro'"
        v-model:first-name="firstName"
        v-model:last-name="lastName"
        :task="task"
        :source="source"
        :has-name-error="hasNameError"
        @start="session.start"
      />
      <StudentBoardScreen
        v-else-if="screen === 'solve' || screen === 'result'"
        :task="task"
        :student-name="fullName || 'Учень'"
        :order="order"
        :selected-block="selectedBlock"
        :marks="screen === 'result' ? marks : null"
        :attempts-left="attemptsLeft"
        @back="session.backToIntro"
        @select="session.toggleSelection"
        @place="session.placeBlock"
        @move="session.moveSelected"
        @check="session.check"
        @retry="session.retry"
        @scan-other="session.startScanning"
      />
      <StudentSuccessScreen
        v-else-if="screen === 'success'"
        :task="task"
        :student-name="fullName || 'Учень'"
        :tries="tries"
        :order="order"
        @scan-next="session.startScanning"
      />
    </template>
  </div>
</template>

<style lang="scss" scoped>
.student-page {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  min-height: 0;
}
</style>
