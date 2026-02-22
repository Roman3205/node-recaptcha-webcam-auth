<template>
  <form @submit.prevent="SubmitForm">
    <vue-recaptcha
      sitekey="CLIENTGOOGLEKEY"
      size="normal"
      theme="light"
      :loading-timeout="loadingTimeout"
      @verify="recaptchaVerified"
      @expire="recaptchaExpired"
      @fail="recaptchaFailed"
      @error="recaptchaError"
      ref="vueRecaptcha"
    >
    </vue-recaptcha>
    <button type="submit">click</button>
  </form>
</template>

<script>
import vueRecaptcha from "vue3-recaptcha2";
import axios from "axios";

export default {
  name: "app",
  components: {
    vueRecaptcha,
  },
  data() {
    return {
      showRecaptcha: false,
      loadingTimeout: 30000, // 30 seconds
    };
  },
  methods: {
    async SubmitForm() {
      try {
        let captcha = localStorage.getItem("captcha");
        let response = await axios.post("/captcha/check", { captcha: captcha });
        console.log(response.data);
      } catch (err) {
        console.log(err);
      }
    },
    recaptchaVerified(response) {
      return localStorage.setItem("captcha", response);
    },
    recaptchaExpired() {
      this.$refs.vueRecaptcha.reset();
    },
    recaptchaFailed() {},
    recaptchaError(reason) {
      console.log(reason);
    },
  },
};
</script>
