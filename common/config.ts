/** Top-level Denoflare configuration object, typically saved in a `.denoflare` file. */
export interface Config {

    /** Known script definitions, by unique `script-name`.
     * 
     * `script-name` must:
     *  - start with a letter
     *  - end with a letter or digit
     *  - include only lowercase letters, digits, underscore, and hyphen
     *  - be 63 characters or less
     * 
     * Only the name must be unique, multiple Script definitions can point to the same worker `path` but different Bindings.
     * This is useful when defining multiple environments for the same script, named `worker-local`, `worker-dev`, `worker-prod`, etc.
     */
    readonly scripts?: Record<string, Script>;

    /** Profile definitions by unique `profile-name`.
     * 
     * `profile-name` must:
     *  - start with a letter
     *  - end with a letter or digit
     *  - include only lowercase letters, digits, and hyphen
     *  - be 36 characters or less
     */
    readonly profiles?: Record<string, Profile>;
}

/** Code isolation to use when running worker scripts with `serve`, the local dev server.
 * 
 * - `'none'`:    Run the worker script in the same isolate as the host.
 *                Easier to debug, but no hot reloads, and same Deno permissions as the host.
 * - `'isolate'`: (default) Run the worker script in a separate isolate (webworker) with no Deno permissions.
 *                Harder to debug, but can be hot reloaded on script changes, and safer.
 */
export type Isolation = 'none' | 'isolate';

/** Cloudflare Worker usage model used when `push`ing a script to Cloudflare. 
 * 
 * See https://developers.cloudflare.com/workers/platform/pricing#usage-models
*/
export type UsageModel = 'bundled' | 'unbound';

/** Script-level configuration */
export interface Script {

    /** (required) Local file path, or https: url to a module-based worker entry point .ts, or a non-module-based worker bundled .js */
    readonly path: string;

    /** Bindings for worker environment variables to use when running locally, or deploying to Cloudflare */
    readonly bindings?: Record<string, Binding>;

    /** If specified, use this port when running `serve`, the local dev server. */
    readonly localPort?: number;

    /** If specified, replace the hostname portion of the incoming `Request.url` at runtime to use this hostname instead of `localhost`.
     * 
     * Useful if your worker does hostname-based routing. */
    readonly localHostname?: string;

    /** If specified, use this isolation level when running `serve`, the local dev server.
     * 
     * (Default: 'isolate') */
    readonly localIsolation?: Isolation;

    /** If specified, use this certificate file when running `serve`, the local dev server, with https. */
    readonly localCertPem?: string;

    /** If specified, use this private key file when running `serve`, the local dev server, with https. */
    readonly localKeyPem?: string;

    /** If specified, use a specific, named Profile defined in `config.profiles`.
     * 
     * (Default: the Profile marked as `default`, or the only Profile defined) */
    readonly profile?: string;

    /** Cloudflare Worker usage model: bundled or unbound.
     * 
     * See https://developers.cloudflare.com/workers/platform/pricing#usage-models
     */
    readonly usageModel?: UsageModel;

    /** Custom domain(s) on which to bind this worker when deploying to Cloudflare.
     * 
     * See https://blog.cloudflare.com/custom-domains-for-workers/
     */
    readonly customDomains?: string[];

    /** If specified, enable or disable the workers.dev route for this worker when deploying to Cloudflare. */
    readonly workersDev?: boolean;

    /** If specified, use this Workers for Platforms dispatch namespace for this worker when deploying to Cloudflare. */
    readonly dispatchNamespace?: string;

    /** Static assets: 'keep' to maintain existing assets, a completion JWT from a successful upload request, or a local directory name. */
    readonly assets?: string;

    /** Static assets configuration: local path to a JSON file conforming to WorkersAssetsConfiguration. */
    readonly assetsConfiguration?: string;

    /** If specified, enable or disable logpush for this worker.
     * 
     * See https://blog.cloudflare.com/workers-logpush-ga/
     */
    readonly logpush?: boolean;

    /** If set, determines worker placement. e.g. smart, smart:wnam, targeted:region:aws:us-east-1. */
    readonly placement?: string;

    /** Tail workers. <service>(:<environment>:<namespace>) */
    readonly tails?: string[];

    /** If specified, the specific compatibility environment for this worker.
     * 
     * See https://developers.cloudflare.com/workers/platform/compatibility-dates/ */
    readonly compatibilityDate?: string;

    /** If specified, the specific compatibility flags for this worker.
     * 
     * See https://developers.cloudflare.com/workers/platform/compatibility-dates/#compatibility-flags */
    readonly compatibilityFlags?: string[];

    /** Whether or not observability is enabled for this worker. */
    readonly observability?: boolean;

    /** Observability sample rate, from 0 to 1 (100%, default) */
    readonly observabilitySampleRate?: number;

    /** Maximum CPU time this worker is allowed to run, in milliseconds. default = 30000 (30 seconds) */
    readonly cpuLimit?: number;

    /** Name-value pairs to use when pushing to AWS Lambda. */
    readonly lambda?: string;

    /** Name-value pairs to use when pushing to Deno Deploy. */
    readonly deploy?: string;

    /** Name-value pairs to use when pushing to Supabase Edge Functions. */
    readonly supabase?: string;
}

/** Binding definition for a worker script environment variable */
export type Binding = TextBinding | SecretBinding | KVNamespaceBinding | DONamespaceBinding | WasmModuleBinding | ServiceBinding | R2BucketBinding | AnalyticsEngineBinding | D1DatabaseBinding | QueueBinding | SecretKeyBinding | BrowserBinding | AiBinding | HyperdriveBinding | VersionMetadataBinding | SendEmailBinding | RatelimitBinding | DispatchNamespaceBinding | AssetsBinding | VpcServiceBinding | WorkerLoaderBinding | K2Binding;

/** Plain-text environment variable binding */
export interface TextBinding {

    /** Value is the string value, with the following replacements:
     *  - `${localPort}` replaced with the localhost port used when running `serve`, the local dev server.
     *    This can be useful when defining a variable for the server Origin, for example.
     *  - `${pushId}` replaced with an incremental push identifier used when running `serve`, the local dev server, or `push` --watch.
     */
    readonly value: string;
}

/** Secret-text environment variable binding */
export interface SecretBinding {

    /** Value can be:
     *  - Secret literal string value
     *  - `aws:<aws-profile-name>`, replaced with the associated `<aws_access_key_id>:<aws_secret_access_key>` from `~/.aws/credentials`.
     *    Useful if you want to keep your credentials in a single file.
     */
    readonly secret: string;
}

/** Workers KV Namespace environment variable binding */
export interface KVNamespaceBinding {

    /** For now, this is the underlying Cloudflare API ID of the Workers KV Namespace. */
    readonly kvNamespace: string;
}

/** Workers Durable Object Namespace environment variable binding */
export interface DONamespaceBinding {

    /** For now, this is either:
     * - The underlying Cloudflare API ID of the Workers Durable Object Namespace
     * - `local:<DOClassName>`: Pointer to a Durable Object class name defined in the same worker script. e.g. `local:MyCounterDO`
     */
    readonly doNamespace: string;

    /**
     * Container config as comma-delimited parameters:
     * image=(<domain>/)<repo>:<tag>   // only required parameter, domain defaults to cf managed registry
     * max-instances=<number>
     * instances=<number>
     * vcpu=<number>
     * memory=<byteunits> // e.g. 128mb
     * disk-size=<byteunits>
     * env-<name>=<value>
     * tier=<number>
     * region=<string>
     * city=<string>
     * name=<string>  // defaults to <script>-<do-namespace-name>-<do-namespace-id>
     */
    readonly container?: string;
}

/** Wasm module environment variable binding */
export interface WasmModuleBinding {

    /** Absolute file path to wasm module */
    readonly wasmModule: string;
}

/** Service environment variable binding */
export interface ServiceBinding {

    /** The service and environment, delimited by ':'.  e.g. my-service:production */
    readonly serviceEnvironment: string;
}

/** R2 environment variable binding */
export interface R2BucketBinding {

    /** The R2 bucket name */
    readonly bucketName: string;
}

/** Analytics Engine environment variable binding */
export interface AnalyticsEngineBinding {

    /** The Analytics Engine dataset name */
    readonly dataset: string;
}

/** D1 database environment variable binding */
export interface D1DatabaseBinding {

    /** The D1 database uuid */
    readonly d1DatabaseUuid: string;
}

/** Queue environment variable binding */
export interface QueueBinding {

    /** The queue name */
    readonly queueName: string;
}

/** Secret key environment variable binding */
export interface SecretKeyBinding {

    /** The secret key's CryptoKey parameters as JSON. */
    readonly secretKey: string;
}

/** Browser Rendering environment variable binding */
export interface BrowserBinding {

    /** Type indicator only, value is ignored. */
    readonly browser: string;
}

/** Ai environment variable binding */
export interface AiBinding {

    /** Type indicator only, value is ignored. */
    readonly ai: string;
}

/** Hyperdrive environment variable binding */
export interface HyperdriveBinding {

    /** Hyperdrive config ID. */
    readonly hyperdrive: string;
}

/** Version Metadata environment variable binding */
export interface VersionMetadataBinding {

    /** Type indicator only, value is ignored. */
    readonly versionMetadata: string;
}

/** Send Email environment variable binding */
export interface SendEmailBinding {

    /** Comma-separated allowed email addresses, or blank/"unrestricted" for no restrictions. */
    readonly sendEmailDestinationAddresses: string;
}

/** Rate Limiting environment variable binding */
export interface RatelimitBinding {

    /** Rate limit namespace, limit, and period.  e.g. 1001:100:60 */
    readonly ratelimit: string;
}

/** Dispatch Namespace environment variable binding */
export interface DispatchNamespaceBinding {

    /** Workers for Platforms dispatch namespace name. */
    readonly dispatchNamespace: string;

    /* Outbound worker config as slash-delimited parameters: service=my-script-name(/environment=my-environment)(/params=param1,param2). */
    readonly outboundWorker?: string;
}

/** Assets environment variable binding */
export interface AssetsBinding {

    /** Type indicator only, value is ignored. */
    readonly assets: string;
}

/** VPC Service environment variable binding */
export interface VpcServiceBinding {

    /** VPC Service ID. */
    readonly vpcService: string;
}

export interface WorkerLoaderBinding {

    /** Type indicator only, value is ignored. */
    readonly workerLoader: string;
}

/** K2 environment variable binding */
export interface K2Binding {

    /** K2 stream ID. */
    readonly k2Stream: string;
}

/** Profile definition, Cloudflare credentials to use when deploying via `push`, or running locally with `serve` using real KV storage. */
export interface Profile {

    /** Cloudflare Account ID: 32-char hex string.
     * 
     * This value can either be specified directly, `${env:VAR_NAME}` to reference an environment variable, or using `${regex:<file-path>:<pattern-with-capturing-group>}` to grab the value from another file.
     */
    readonly accountId: string;

    /** Cloudflare API token: Value obtained from the Cloudflare dashboard (My Profile -> [API Tokens](https://dash.cloudflare.com/profile/api-tokens)) when creating the token under this account. 
     * 
     * This value can either be specified directly, `${env:VAR_NAME}` to reference an environment variable, or using `${regex:<file-path>:<pattern-with-capturing-group>}` to grab the value from another file.
     */
    readonly apiToken: string;

    /** If there are multiple profiles defined, choose this one as the default (when no `--profile` is explicitly specified or configured). 
     * 
     * There can only be one default profile.
    */
    readonly default?: boolean;
}

//

export function isTextBinding(binding: Binding): binding is TextBinding {
    // deno-lint-ignore no-explicit-any
    return typeof (binding as any).value === 'string';
}

export function isSecretBinding(binding: Binding): binding is SecretBinding {
    // deno-lint-ignore no-explicit-any
    return typeof (binding as any).secret === 'string';
}

export function isKVNamespaceBinding(binding: Binding): binding is KVNamespaceBinding {
    // deno-lint-ignore no-explicit-any
    return typeof (binding as any).kvNamespace === 'string';
}

export function isDONamespaceBinding(binding: Binding): binding is DONamespaceBinding {
    // deno-lint-ignore no-explicit-any
    return typeof (binding as any).doNamespace === 'string';
}

export function isWasmModuleBinding(binding: Binding): binding is WasmModuleBinding {
    // deno-lint-ignore no-explicit-any
    return typeof (binding as any).wasmModule === 'string';
}

export function isServiceBinding(binding: Binding): binding is ServiceBinding {
    // deno-lint-ignore no-explicit-any
    return typeof (binding as any).serviceEnvironment === 'string';
}

export function isR2BucketBinding(binding: Binding): binding is R2BucketBinding {
    // deno-lint-ignore no-explicit-any
    return typeof (binding as any).bucketName === 'string';
}

export function isAnalyticsEngineBinding(binding: Binding): binding is AnalyticsEngineBinding {
    // deno-lint-ignore no-explicit-any
    return typeof (binding as any).dataset === 'string';
}

export function isD1DatabaseBinding(binding: Binding): binding is D1DatabaseBinding {
    // deno-lint-ignore no-explicit-any
    return typeof (binding as any).d1DatabaseUuid === 'string';
}

export function isQueueBinding(binding: Binding): binding is QueueBinding {
    // deno-lint-ignore no-explicit-any
    return typeof (binding as any).queueName === 'string';
}

export function isSecretKeyBinding(binding: Binding): binding is SecretKeyBinding {
    // deno-lint-ignore no-explicit-any
    return typeof (binding as any).secretKey === 'string';
}

export function isBrowserBinding(binding: Binding): binding is BrowserBinding {
    // deno-lint-ignore no-explicit-any
    return typeof (binding as any).browser === 'string';
}

export function isAiBinding(binding: Binding): binding is AiBinding {
    // deno-lint-ignore no-explicit-any
    return typeof (binding as any).ai === 'string';
}

export function isHyperdriveBinding(binding: Binding): binding is HyperdriveBinding {
    // deno-lint-ignore no-explicit-any
    return typeof (binding as any).hyperdrive === 'string';
}

export function isVersionMetadataBinding(binding: Binding): binding is VersionMetadataBinding {
    // deno-lint-ignore no-explicit-any
    return typeof (binding as any).versionMetadata === 'string';
}

export function isSendEmailBinding(binding: Binding): binding is SendEmailBinding {
    // deno-lint-ignore no-explicit-any
    return typeof (binding as any).sendEmailDestinationAddresses === 'string';
}

export function isRatelimitBinding(binding: Binding): binding is RatelimitBinding {
    // deno-lint-ignore no-explicit-any
    return typeof (binding as any).ratelimit === 'string';
}

export function isDispatchNamespaceBinding(binding: Binding): binding is DispatchNamespaceBinding {
    // deno-lint-ignore no-explicit-any
    return typeof (binding as any).dispatchNamespace === 'string';
}

export function isAssetsBinding(binding: Binding): binding is AssetsBinding {
    // deno-lint-ignore no-explicit-any
    return typeof (binding as any).assets === 'string';
}

export function isVpcServiceBinding(binding: Binding): binding is VpcServiceBinding {
    // deno-lint-ignore no-explicit-any
    return typeof (binding as any).vpcService === 'string';
}

export function isWorkerLoaderBinding(binding: Binding): binding is WorkerLoaderBinding {
    // deno-lint-ignore no-explicit-any
    return typeof (binding as any).workerLoader === 'string';
}

export function isK2Binding(binding: Binding): binding is K2Binding {
    // deno-lint-ignore no-explicit-any
    return typeof (binding as any).k2Stream === 'string';
}
