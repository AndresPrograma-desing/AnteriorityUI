import React, { Suspense, useEffect, useMemo, useState } from 'react';
import { request } from '../../../common/api/client';
import { THEME_MODES } from '../../../common/theme/colors';
import { mergeComponentRegistry } from '../../../common/ui-config/registry';
import Callout from '../Callout/index';
import Skeleton from '../Skeleton/index';
import { DEFAULT_RENDERER_LABELS } from './constants';
import {
  buildResolvedComponentProps,
  sanitizeComponentProps,
  validateUiComponentConfig,
} from './utils';
import styles from './index.module.css';

class UiConfigErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error) {
    this.props.onError?.(error);
  }

  componentDidUpdate(prevProps) {
    if (prevProps.resetKey !== this.props.resetKey && this.state.error) {
      this.setState({ error: null });
    }
  }

  render() {
    if (this.state.error) {
      if (typeof this.props.errorFallback === 'function') {
        return this.props.errorFallback(this.state.error);
      }
      if (this.props.errorFallback) return this.props.errorFallback;
      return (
        <Callout
          variant="danger"
          theme={this.props.theme}
          title={DEFAULT_RENDERER_LABELS.renderErrorTitle}
        >
          {this.state.error?.message || String(this.state.error)}
        </Callout>
      );
    }
    return this.props.children;
  }
}

const DefaultLoadingFallback = () => (
  <div className={styles.loadingBox}>
    <Skeleton width="45%" height="20px" />
    <Skeleton width="100%" height="44px" />
    <Skeleton width="85%" height="44px" />
  </div>
);

const UiConfigRenderer = ({
  config,
  uiConfig,
  endpoint,
  onLoad,
  fallbackConfig,
  registry,
  context,
  componentProps,
  handlers,
  onAction,
  onLoaded,
  onError,
  theme = THEME_MODES.LIGHT,
  loadingFallback,
  errorFallback,
  showValidationErrors = true,
  className = '',
  style,
}) => {
  const directConfig = config ?? uiConfig;
  const [remoteConfig, setRemoteConfig] = useState(null);
  const [loadingRemote, setLoadingRemote] = useState(
    Boolean(!directConfig && (endpoint || typeof onLoad === 'function'))
  );
  const [loadError, setLoadError] = useState(null);

  useEffect(() => {
    if (directConfig || (!endpoint && typeof onLoad !== 'function')) {
      setLoadingRemote(false);
      setLoadError(null);
      return undefined;
    }

    let cancelled = false;
    setLoadingRemote(true);
    setLoadError(null);

    const loader =
      typeof onLoad === 'function'
        ? Promise.resolve(onLoad(endpoint))
        : request(endpoint, { method: 'GET' });

    loader
      .then((res) => {
        if (cancelled) return;
        const resolved = res && typeof res === 'object' && res.config && !res.component
          ? { ...res, ...(res.config.component ? res.config : { uiConfig: res.config }) }
          : res;
        setRemoteConfig(resolved);
        setLoadingRemote(false);
        onLoaded?.(resolved);
      })
      .catch((err) => {
        if (cancelled) return;
        setLoadError(err);
        setLoadingRemote(false);
        onError?.(err);
      });

    return () => {
      cancelled = true;
    };
  }, [directConfig, endpoint, onLoad, onLoaded, onError]);

  const effectiveRegistry = useMemo(
    () => mergeComponentRegistry(registry),
    [registry]
  );

  const activeConfig = directConfig ?? remoteConfig ?? (loadError ? fallbackConfig : null);

  const validation = useMemo(
    () => validateUiComponentConfig(activeConfig, effectiveRegistry),
    [activeConfig, effectiveRegistry]
  );

  const resolvedProps = useMemo(() => {
    if (!validation.valid || !validation.entry) return {};
    return buildResolvedComponentProps({
      normalized: validation.normalized,
      entry: validation.entry,
      context,
      componentProps,
      onAction,
      handlers,
    });
  }, [validation, context, componentProps, onAction, handlers]);

  if (loadingRemote) {
    return (
      <div className={`${styles.root} ${className}`.trim()} style={style}>
        {loadingFallback ?? <DefaultLoadingFallback />}
      </div>
    );
  }

  if (loadError && !fallbackConfig) {
    return (
      <div className={`${styles.root} ${className}`.trim()} style={style}>
        {typeof errorFallback === 'function'
          ? errorFallback(loadError)
          : errorFallback || (
              <Callout
                variant="danger"
                theme={theme}
                title={DEFAULT_RENDERER_LABELS.loadErrorTitle}
              >
                {loadError?.message || String(loadError)}
              </Callout>
            )}
      </div>
    );
  }

  if (!validation.valid || !validation.entry) {
    if (!showValidationErrors) return null;
    return (
      <div className={`${styles.root} ${className}`.trim()} style={style}>
        {typeof errorFallback === 'function'
          ? errorFallback(new Error(validation.errors.join(' ')))
          : errorFallback || (
              <Callout
                variant="warning"
                theme={theme}
                title={DEFAULT_RENDERER_LABELS.invalidConfigTitle}
              >
                {validation.errors.join(' ')}
              </Callout>
            )}
      </div>
    );
  }

  const TargetComponent = validation.entry.component;
  const boundaryKey = `${validation.normalized.component}:${validation.normalized.id || ''}:${JSON.stringify(validation.normalized.props)}`;

  return (
    <div className={`${styles.root} ${className}`.trim()} style={style}>
      <UiConfigErrorBoundary
        resetKey={boundaryKey}
        theme={theme}
        errorFallback={errorFallback}
        onError={onError}
      >
        <Suspense fallback={loadingFallback ?? <DefaultLoadingFallback />}>
          <TargetComponent {...resolvedProps} />
        </Suspense>
      </UiConfigErrorBoundary>
    </div>
  );
};

UiConfigRenderer.THEMES = THEME_MODES;

export {
  THEME_MODES,
  buildResolvedComponentProps,
  sanitizeComponentProps,
  validateUiComponentConfig,
};
export default UiConfigRenderer;
