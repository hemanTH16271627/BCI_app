import React, { useMemo, useRef, useState, useEffect } from 'react';
import {
  ActivityIndicator,
  BackHandler,
  NativeModules,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { WebView } from 'react-native-webview';

const TieUpWebView = WebView as unknown as React.ComponentType<any>;

const FALLBACK_LAN_URL = 'http://10.85.140.85:3000';

function resolveDefaultWebAppUrl(): string {
  try {
    const scriptUrl: string | undefined = NativeModules?.SourceCode?.scriptURL;
    if (scriptUrl) {
      const match = scriptUrl.match(/^(?:https?|exp):\/\/([^:/?#]+)/i);
      const host = match?.[1];
      if (host && host !== 'localhost' && host !== '127.0.0.1' && !host.endsWith('.exp.direct')) {
        return `http://${host}:3000`;
      }
    }
  } catch {
    // Use fallback URL
  }
  return FALLBACK_LAN_URL;
}

export default function App() {
  const defaultUrl = useMemo(() => resolveDefaultWebAppUrl(), []);
  const [url, setUrl] = useState(defaultUrl);
  const [draftUrl, setDraftUrl] = useState(defaultUrl);
  const [canGoBack, setCanGoBack] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [showUrlBar, setShowUrlBar] = useState(false);
  const webViewRef = useRef<WebView>(null);

  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (canGoBack && webViewRef.current) {
        webViewRef.current.goBack();
        return true;
      }
      return false;
    });
    return () => sub.remove();
  }, [canGoBack]);

  const applyCustomUrl = () => {
    const cleaned = draftUrl.trim();
    if (!cleaned) return;
    const normalized = /^https?:\/\//i.test(cleaned) ? cleaned : `http://${cleaned}`;
    setLoadError(null);
    setLoading(true);
    setUrl(normalized);
    setShowUrlBar(false);
  };

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <StatusBar style="dark" />

        <View style={styles.header}>
          <View style={styles.brandRow}>
            <Text style={styles.brandTitle}>TieUP</Text>
            <View style={styles.brandBadge}>
              <Text style={styles.brandBadgeText}>INDIA</Text>
            </View>
          </View>
          <View style={styles.headerActions}>
            <Pressable onPress={() => setShowUrlBar(v => !v)} style={styles.headerBtn}>
              <Text style={styles.headerBtnText}>{showUrlBar ? 'Close' : 'Server'}</Text>
            </Pressable>
            <Pressable
              onPress={() => {
                setLoadError(null);
                webViewRef.current?.reload();
              }}
              style={[styles.headerBtn, styles.headerBtnPrimary]}
            >
              <Text style={styles.headerBtnPrimaryText}>Reload</Text>
            </Pressable>
          </View>
        </View>

        {showUrlBar && (
          <View style={styles.urlBar}>
            <TextInput
              value={draftUrl}
              onChangeText={setDraftUrl}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="url"
              placeholder="http://10.85.140.85:3000"
              style={styles.urlInput}
            />
            <Pressable onPress={applyCustomUrl} style={styles.goBtn}>
              <Text style={styles.goBtnText}>Go</Text>
            </Pressable>
          </View>
        )}

        <View style={styles.webContainer}>
          {loadError ? (
            <View style={styles.errorCard}>
              <Text style={styles.errorTitle}>Cannot reach TieUP Server</Text>
              <Text style={styles.errorSubtitle}>{url}</Text>
              <Text style={styles.errorMessage}>{loadError}</Text>
              <Text style={styles.errorHint}>
                Make sure your phone and laptop are on the same Wi-Fi network, or tap Server above to enter a tunnel URL.
              </Text>
              <Pressable
                onPress={() => {
                  setLoadError(null);
                  setLoading(true);
                  webViewRef.current?.reload();
                }}
                style={styles.retryBtn}
              >
                <Text style={styles.retryBtnText}>Retry Connection</Text>
              </Pressable>
            </View>
          ) : (
            <TieUpWebView
              ref={webViewRef}
              source={{ uri: url }}
              style={styles.webview}
              javaScriptEnabled
              domStorageEnabled
              sharedCookiesEnabled
              mixedContentMode="always"
              originWhitelist={['*']}
              pullToRefreshEnabled
              onLoadStart={() => {
                setLoading(true);
                setLoadError(null);
              }}
              onLoadEnd={() => setLoading(false)}
              onError={(e: any) => {
                setLoading(false);
                setLoadError(e.nativeEvent.description || 'Connection failed');
              }}
              onNavigationStateChange={(navState: any) => setCanGoBack(Boolean(navState.canGoBack))}
            />
          )}

          {loading && !loadError && (
            <View style={styles.loadingOverlay} pointerEvents="none">
              <ActivityIndicator size="large" color="#1A3C6E" />
              <Text style={styles.loadingText}>Loading TieUP...</Text>
            </View>
          )}
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FFFFFF'
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    backgroundColor: '#FFFFFF'
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8
  },
  brandTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#1A3C6E'
  },
  brandBadge: {
    backgroundColor: '#F7A800',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999
  },
  brandBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800'
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8
  },
  headerBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    backgroundColor: '#F8F9FC'
  },
  headerBtnText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1C1C2E'
  },
  headerBtnPrimary: {
    backgroundColor: '#1A3C6E',
    borderColor: '#1A3C6E'
  },
  headerBtnPrimaryText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF'
  },
  urlBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#F8F9FC',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB'
  },
  urlInput: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 7,
    fontSize: 13
  },
  goBtn: {
    backgroundColor: '#F7A800',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8
  },
  goBtnText: {
    fontWeight: '700',
    color: '#1C1C2E',
    fontSize: 13
  },
  webContainer: {
    flex: 1,
    position: 'relative',
    backgroundColor: '#F8F9FC'
  },
  webview: {
    flex: 1
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(248, 249, 252, 0.85)',
    gap: 10
  },
  loadingText: {
    color: '#1A3C6E',
    fontWeight: '600',
    fontSize: 14
  },
  errorCard: {
    flex: 1,
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#1A3C6E'
  },
  errorSubtitle: {
    fontSize: 13,
    color: '#6B7280',
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace'
  },
  errorMessage: {
    fontSize: 13,
    color: '#B91C1C',
    textAlign: 'center'
  },
  errorHint: {
    fontSize: 13,
    color: '#4B5563',
    textAlign: 'center',
    lineHeight: 19,
    marginTop: 4
  },
  retryBtn: {
    marginTop: 8,
    backgroundColor: '#1A3C6E',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 10
  },
  retryBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14
  }
});
