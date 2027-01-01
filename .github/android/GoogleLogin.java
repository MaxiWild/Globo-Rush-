package com.ddr14k.globorush;

import android.os.CancellationSignal;
import androidx.core.content.ContextCompat;
import androidx.credentials.ClearCredentialStateRequest;
import androidx.credentials.Credential;
import androidx.credentials.CredentialManager;
import androidx.credentials.CredentialManagerCallback;
import androidx.credentials.GetCredentialRequest;
import androidx.credentials.GetCredentialResponse;
import androidx.credentials.exceptions.ClearCredentialException;
import androidx.credentials.exceptions.GetCredentialCancellationException;
import androidx.credentials.exceptions.GetCredentialException;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.google.android.libraries.identity.googleid.GetSignInWithGoogleOption;
import com.google.android.libraries.identity.googleid.GoogleIdTokenCredential;

/**
 * Google sign-in for the APK. Google refuses its web sign-in page inside an app's WebView, so Android shows its own account window.
 * js/online/cloud.js calls it and passes the token to Firebase. apk.yml copies this file into the Android project.
 */
@CapacitorPlugin(name = "GoogleLogin")
public class GoogleLogin extends Plugin {
  @PluginMethod
  public void signIn(PluginCall call) {
    String client = call.getString("client");
    if (client == null) { call.reject("no client", "other"); return; }
    GetCredentialRequest request = new GetCredentialRequest.Builder()
      .addCredentialOption(new GetSignInWithGoogleOption.Builder(client).build()).build();
    getActivity().runOnUiThread(() -> CredentialManager.create(getContext()).getCredentialAsync(getActivity(), request, new CancellationSignal(),
      ContextCompat.getMainExecutor(getContext()), new CredentialManagerCallback<GetCredentialResponse, GetCredentialException>() {
        @Override
        public void onResult(GetCredentialResponse response) {
          Credential c = response.getCredential();
          if (!GoogleIdTokenCredential.TYPE_GOOGLE_ID_TOKEN_CREDENTIAL.equals(c.getType())) { call.reject("type " + c.getType(), "other"); return; }
          JSObject result = new JSObject();
          result.put("idToken", GoogleIdTokenCredential.createFrom(c.getData()).getIdToken());
          call.resolve(result);
        }

        @Override
        public void onError(GetCredentialException e) {
          String text = String.valueOf(e.getMessage());
          // "[16]" and "[28444]": the app's signature is not registered in Firebase. Android reports the first one as a cancel
          boolean setup = text.contains("[16]") || text.contains("28444");
          call.reject(text, setup ? "setup" : e instanceof GetCredentialCancellationException ? "cancel" : "other");
        }
      }));
  }

  @PluginMethod
  public void signOut(PluginCall call) {
    CredentialManager.create(getContext()).clearCredentialStateAsync(new ClearCredentialStateRequest(), new CancellationSignal(),
      ContextCompat.getMainExecutor(getContext()), new CredentialManagerCallback<Void, ClearCredentialException>() {
        @Override
        public void onResult(Void v) { call.resolve(); }

        @Override
        public void onError(ClearCredentialException e) { call.resolve(); }
      });
  }
}
