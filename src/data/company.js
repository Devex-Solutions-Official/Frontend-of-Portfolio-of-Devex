export const PROCESS_STEPS = [
  {
    number: '01',
    title: 'Discovery',
    description:
      'We discuss your goals, workflows, and requirements to understand what the software needs to do.',
  },
  {
    number: '02',
    title: 'Planning and design',
    description:
      'We map out the system structure, database schema, and interface layout before writing code.',
  },
  {
    number: '03',
    title: 'Development',
    description:
      'We build the frontend, backend, database, and integrations in clear, reviewable milestones.',
  },
  {
    number: '04',
    title: 'Testing and launch',
    description:
      'We test forms, responsive layouts, and API flows across devices before deploying to production.',
  },
  {
    number: '05',
    title: 'Support',
    description:
      'We stay available after launch for fixes, updates, and follow-on work as your business grows.',
  },
];

export const TECH_STACK_GROUPS = [
  {
    id: 'frontend',
    title: 'Frontend',
    description: 'User interfaces, responsive layouts, client logic, and fast build tooling.',
    items: [
      {
        name: 'HTML',
        color: '#E34F26',
        usage: 'Semantic document structure and accessible page landmarks.',
        path: 'M1.5 0h21l-1.91 21.563L11.977 24l-8.564-2.438L1.5 0zm7.031 9.75l-.232-2.718 10.059.003.23-2.622L5.412 4.41l.698 8.01h9.126l-.326 3.426-2.91.804-2.955-.81-.188-2.11H6.248l.33 4.171L12 19.351l5.379-1.443.744-8.157H8.531z',
      },
      {
        name: 'CSS',
        color: '#1572B6',
        usage: 'Responsive grid layouts, custom properties, and subtle transitions.',
        path: 'M1.5 0h21l-1.91 21.563L11.977 24l-8.565-2.438L1.5 0zm17.09 4.413L5.41 4.41l.213 2.622 10.125.002-.255 2.716h-6.64l.24 2.573h6.182l-.366 3.523-2.91.804-2.956-.81-.188-2.11h-2.61l.29 3.855L12 19.288l5.373-1.53L18.59 4.414z',
      },
      {
        name: 'JavaScript',
        color: '#CA8A04',
        usage: 'Interactive UI behavior, API requests, and client validation.',
        path: 'M0 0h24v24H0V0zm22.034 18.276c-.175-1.095-.888-2.015-3.003-2.873-.736-.345-1.554-.585-1.797-1.14-.091-.33-.105-.51-.046-.705.15-.646.915-.84 1.515-.66.39.12.75.42.976.9 1.034-.676 1.034-.676 1.755-1.125-.27-.42-.404-.601-.586-.78-.63-.705-1.469-1.065-2.834-1.034l-.705.089c-.676.165-1.32.525-1.71 1.005-1.14 1.291-.811 3.541.569 4.471 1.365 1.02 3.361 1.244 3.616 2.205.24 1.17-.87 1.545-1.966 1.41-.811-.18-1.26-.586-1.755-1.336l-1.83 1.051c.21.48.45.689.81 1.109 1.74 1.756 6.09 1.666 6.871-1.004.029-.09.24-.705.074-1.65l.046.067zm-8.983-7.245h-2.248c0 1.938-.009 3.864-.009 5.805 0 1.232.063 2.363-.138 2.711-.33.689-1.18.601-1.566.48-.396-.196-.597-.466-.83-.855-.063-.105-.11-.196-.127-.196l-1.825 1.125c.305.63.75 1.172 1.324 1.517.855.51 2.004.675 3.207.405.783-.226 1.458-.691 1.811-1.411.51-.93.402-2.07.397-3.346.012-2.054 0-4.109 0-6.179l.004-.056z',
      },
      {
        name: 'TypeScript',
        color: '#3178C6',
        usage: 'Type-safe application state, props, and shared data contracts.',
        path: 'M1.125 0C.502 0 0 .502 0 1.125v21.75C0 23.498.502 24 1.125 24h21.75c.623 0 1.125-.502 1.125-1.125V1.125C24 .502 23.498 0 22.875 0zm17.363 9.75c.612 0 1.154.037 1.627.111a6.38 6.38 0 0 1 1.306.34v2.458a3.95 3.95 0 0 0-.643-.361 5.093 5.093 0 0 0-.717-.26 5.453 5.453 0 0 0-1.426-.2c-.3 0-.573.028-.819.086a2.1 2.1 0 0 0-.623.242c-.17.104-.3.229-.393.374a.888.888 0 0 0-.14.49c0 .196.053.373.156.529.104.156.252.304.443.444s.423.276.696.41c.273.135.582.274.926.416.47.197.892.407 1.266.628.374.222.695.473.963.753.268.279.472.598.614.957.142.359.214.776.214 1.253 0 .657-.125 1.21-.373 1.656a3.033 3.033 0 0 1-1.012 1.085 4.38 4.38 0 0 1-1.487.596c-.566.12-1.163.18-1.79.18a9.916 9.916 0 0 1-1.84-.164 5.544 5.544 0 0 1-1.512-.493v-2.63c.502.333 1.055.58 1.658.74.603.16 1.162.24 1.678.24.31 0 .59-.024.84-.074a1.9 1.9 0 0 0 .625-.225c.17-.1.3-.228.393-.384a1.01 1.01 0 0 0 .14-.535c0-.205-.059-.39-.176-.555a1.81 1.81 0 0 0-.485-.462 4.74 4.74 0 0 0-.741-.416c-.288-.135-.607-.277-.956-.424-.455-.19-.865-.397-1.23-.62a3.7 3.7 0 0 1-.929-.75 3.12 3.12 0 0 1-.59-.962 3.55 3.55 0 0 1-.207-1.257c0-.627.122-1.164.367-1.611.244-.447.575-.813.99-1.097.416-.285.899-.495 1.448-.63.55-.135 1.132-.203 1.747-.203zm-11.09 2.567H4v-2.317h10.224v2.317h-3.418v9.811H7.398v-9.81z',
      },
      {
        name: 'Tailwind CSS',
        color: '#06B6D4',
        usage: 'Consistent utility styling, spacing tokens, and responsive breakpoints.',
        path: 'M12.001 4.8c-3.2 0-5.2 1.6-6 4.8 1.2-1.6 2.6-2.2 4.2-1.8.913.228 1.565.89 2.288 1.624C13.666 10.618 15.027 12 18.001 12c3.2 0 5.2-1.6 6-4.8-1.2 1.6-2.6 2.2-4.2 1.8-.913-.228-1.565-.89-2.288-1.624C16.337 6.182 14.976 4.8 12.001 4.8zm-6 7.2c-3.2 0-5.2 1.6-6 4.8 1.2-1.6 2.6-2.2 4.2-1.8.913.228 1.565.89 2.288 1.624 1.177 1.194 2.538 2.576 5.512 2.576 3.2 0 5.2-1.6 6-4.8-1.2 1.6-2.6 2.2-4.2 1.8-.913-.228-1.565-.89-2.288-1.624C10.337 13.382 8.976 12 6.001 12z',
      },
      {
        name: 'Bootstrap',
        color: '#7952B3',
        usage: 'Rapid admin dashboards and structured form layouts.',
        path: 'M11.77 11.24H9.956V8.202h2.152c1.17 0 1.834.522 1.834 1.466 0 1.008-.773 1.572-2.174 1.572zm.324 1.206H9.957v3.348h2.231c1.459 0 2.232-.585 2.232-1.685 0-1.099-.795-1.663-2.326-1.663zM24 11.39v1.218c-1.128.108-1.817.944-2.226 2.268-.407 1.319-.463 2.937-.42 4.186.045 1.3-.968 2.5-2.337 2.5H4.985c-1.37 0-2.383-1.2-2.337-2.5.043-1.249-.013-2.867-.42-4.186-.41-1.324-1.1-2.16-2.228-2.268v-1.218c1.128-.108 1.818-.944 2.228-2.268.407-1.319.463-2.937.42-4.186-.045-1.3.968-2.5 2.337-2.5h14.032c1.37 0 2.382 1.2 2.337 2.5-.043 1.249.013 2.867.42 4.186.41 1.324 1.098 2.16 2.226 2.268zm-7.927 2.817c0-1.354-.953-2.333-2.368-2.488v-.057c1.04-.169 1.856-1.135 1.856-2.213 0-1.537-1.213-2.538-3.062-2.538h-4.16v10.172h4.182c2.218 0 3.552-1.086 3.552-2.876z',
      },
      {
        name: 'React',
        color: '#087EA4',
        usage: 'Component-driven storefronts, role panels, and single-page apps.',
        path: 'M14.23 12.004a2.236 2.236 0 0 1-2.235 2.236 2.236 2.236 0 0 1-2.236-2.236 2.236 2.236 0 0 1 2.235-2.236 2.236 2.236 0 0 1 2.236 2.236zm2.648-10.69c-1.346 0-3.107.96-4.888 2.622-1.78-1.653-3.542-2.602-4.887-2.602-.41 0-.783.093-1.106.278-1.375.793-1.683 3.264-.973 6.365C1.98 8.917 0 10.42 0 12.004c0 1.59 1.99 3.097 5.043 4.03-.704 3.113-.39 5.588.988 6.38.32.187.69.275 1.102.275 1.345 0 3.107-.96 4.888-2.624 1.78 1.654 3.542 2.603 4.887 2.603.41 0 .783-.09 1.106-.275 1.374-.792 1.683-3.263.973-6.365C22.02 15.096 24 13.59 24 12.004c0-1.59-1.99-3.097-5.043-4.032.704-3.11.39-5.587-.988-6.38-.318-.184-.688-.277-1.092-.278z',
      },
      {
        name: 'Vite',
        color: '#646CFF',
        usage: 'Fast local development server and optimized production asset bundling.',
        path: 'M23.884 4.104L12.642 23.828a.75.75 0 0 1-1.302 0L.116 4.104a.75.75 0 0 1 .812-1.102L12 5.21l11.072-2.208a.75.75 0 0 1 .812 1.102zM14.79 1.5L12 12.66 9.21 1.5l5.58 0z',
      },
    ],
  },
  {
    id: 'backend',
    title: 'Backend',
    description: 'Server APIs, authentication, business rules, and workflow integrations.',
    items: [
      {
        name: 'PHP',
        color: '#777BB4',
        usage: 'REST APIs, order management backends, and shared-hosting deployments.',
        path: 'M7.01 10.207h-.944l-.515 2.648h.838c.556 0 .97-.105 1.248-.312.276-.208.458-.535.545-.98.084-.435.046-.752-.116-.952-.161-.2-.507-.304-1.056-.404zM12 6C5.373 6 0 8.686 0 12s5.373 6 12 6 12-2.686 12-6-5.373-6-12-6zm-2.464 6.72c-.22.586-.571 1.036-1.05 1.348-.478.313-1.064.469-1.758.469H5.27l-.39 2.002H3.43l1.39-7.139h2.253c.887 0 1.547.207 1.981.622.435.414.573.987.415 1.718-.052.27-.114.66-.133.98zm3.748 1.817l.633-3.25c.07-.36.046-.617-.074-.77-.121-.153-.36-.23-.718-.23h-.902l-.827 4.25H10.02l1.39-7.14h1.378l-.37 1.903h1.07c.747 0 1.288.152 1.622.456.334.304.432.775.294 1.412l-.687 3.369h-1.433zm7.285-1.817c-.22.586-.571 1.036-1.05 1.348-.479.313-1.065.469-1.759.469h-1.458l-.39 2.002h-1.45l1.39-7.139h2.253c.887 0 1.547.207 1.982.622.434.414.572.987.414 1.718-.052.27-.113.66-.132.98zm-2.65-2.513h-.944l-.515 2.648h.839c.555 0 .97-.105 1.247-.312.276-.208.458-.535.545-.98.084-.435.046-.752-.116-.952-.161-.2-.507-.304-1.056-.404z',
      },
      {
        name: 'Node.js',
        color: '#339933',
        usage: 'Real-time services, webhook handlers, and backend automation scripts.',
        path: 'M11.998 24c-.321 0-.641-.084-.922-.247l-2.936-1.737c-.438-.245-.224-.332-.08-.383.585-.203.703-.25 1.328-.604.065-.037.151-.023.218.017l2.256 1.339c.082.045.197.045.272 0l8.795-5.076c.082-.047.134-.141.134-.238V6.921c0-.099-.053-.192-.137-.242l-8.791-5.072c-.081-.047-.189-.047-.271 0L3.075 6.68c-.085.049-.139.142-.139.242v10.149c0 .097.054.189.139.235l2.409 1.392c1.307.654 2.108-.116 2.108-.89V7.787c0-.142.114-.253.256-.253h1.115c.139 0 .255.112.255.253v10.021c0 1.745-.95 2.745-2.604 2.745-.508 0-.909 0-2.026-.551L2.28 18.675c-.57-.329-.922-.945-.922-1.604V6.921c0-.659.352-1.275.922-1.603l8.795-5.082c.557-.315 1.296-.315 1.848 0l8.794 5.082c.57.329.924.944.924 1.603v10.15c0 .659-.354 1.273-.924 1.604l-8.794 5.078c-.28.163-.601.247-.925.247z',
      },
      {
        name: 'Python',
        color: '#3776AB',
        usage: 'AI pipelines, data processing workflows, and automated scripting.',
        path: 'M11.914 0C5.82 0 6.2 2.656 6.2 2.656l.007 2.752h5.814v.826H3.9S0 5.789 0 11.969c0 6.18 3.403 5.96 3.403 5.96h2.03v-2.867s-.109-3.42 3.35-3.42h5.766s3.24.052 3.24-3.148V3.202S18.28 0 11.913 0zM8.708 1.85a1.05 1.05 0 1 1 0 2.1 1.05 1.05 0 0 1 0-2.1zM12.086 24c6.094 0 5.714-2.656 5.714-2.656l-.007-2.752H11.98v-.826h8.12S24 18.21 24 12.031c0-6.18-3.403-5.96-3.403-5.96h-2.03v2.867s.109 3.42-3.35 3.42H9.452s-3.24-.052-3.24 3.148v5.292S5.72 24 12.087 24zm3.206-1.85a1.05 1.05 0 1 1 0-2.1 1.05 1.05 0 0 1 0 2.1z',
      },
    ],
  },
  {
    id: 'database',
    title: 'Database',
    description: 'Structured records, product catalogs, orders, and real-time sync.',
    items: [
      {
        name: 'MySQL',
        color: '#4479A1',
        usage: 'Relational schemas for e-commerce inventory, orders, and user data.',
        path: 'M16.405 5.501c-.115 0-.193.014-.274.033v.013h.014c.054.104.146.18.214.273.054.107.1.214.154.32l.014-.015c.094-.066.14-.172.14-.333-.04-.047-.046-.094-.08-.14-.04-.067-.126-.1-.18-.153zM5.77 18.695h-.927a50.854 50.854 0 0 0-.27-4.41h-.008l-1.41 4.41H2.45l-1.4-4.41h-.01a72.892 72.892 0 0 0-.195 4.41H0c.055-1.966.192-3.81.41-5.53h1.15l1.335 4.064h.008l1.347-4.064h1.095c.247 1.874.388 3.718.425 5.53zm4.828-3.997l-1.501 4.303c-.297.813-.773 1.224-1.432 1.224-.221 0-.421-.04-.6-.115l.195-.65c.11.044.234.066.37.066.342 0 .6-.222.77-.665l.096-.255-1.572-3.908h.974l1.028 2.912h.008l.918-2.912h.776zm3.93 2.845c0 .777-.527 1.236-1.584 1.236-.562 0-1.053-.105-1.473-.313l.186-.714c.385.188.807.283 1.266.283.49 0 .734-.157.734-.472 0-.218-.177-.376-.53-.476l-.65-.185c-.693-.197-1.038-.555-1.038-1.073 0-.728.545-1.153 1.635-1.153.473 0 .914.075 1.322.226l-.19.687a2.84 2.84 0 0 0-1.087-.208c-.477 0-.715.134-.715.4 0 .203.164.342.493.42l.66.16c.693.172 1.04.565 1.04 1.182zM24 18.695h-.875v-5.53H24v5.53zm-5.228-3.997c-1.033 0-1.55.702-1.55 2.104 0 1.34.513 2.01 1.54 2.01.99 0 1.484-.664 1.484-1.993 0-1.414-.49-2.12-1.474-2.12zm-.01-1.616c1.565 0 2.347 1.01 2.347 3.03 0 1.98-.788 2.97-2.365 2.97-1.6 0-2.4-.99-2.4-2.97 0-2.02.805-3.03 2.418-3.03z',
      },
      {
        name: 'MongoDB',
        color: '#47A248',
        usage: 'Flexible JSON document collections for dynamic app records.',
        path: 'M17.193 9.555c-1.264-5.58-4.252-7.414-4.573-8.115-.28-.394-.53-.954-.735-1.44-.036.495-.055.685-.523 1.184-.723.566-4.438 3.682-4.74 10.02-.282 5.912 4.27 9.435 4.888 9.884l.07.05A73.49 73.49 0 0 1 11.91 24h.481c.114-1.032.284-2.056.51-3.07.417-.296.604-.463.85-.693a11.342 11.342 0 0 0 3.639-8.464c.01-.814-.103-1.662-.197-2.218zm-5.336 8.195s0-8.291.275-8.29c.213 0 .49 10.695.49 10.695-.381-.045-.765-1.76-.765-2.405z',
      },
      {
        name: 'Firebase',
        color: '#DD2C00',
        usage: 'Real-time listeners, cloud auth, and lightweight notifications.',
        path: 'M3.89 15.672L6.255.461A.542.542 0 0 1 7.27.288l2.543 4.771zm16.794 3.692l-2.25-14a.54.54 0 0 0-.919-.295L3.316 19.365l7.856 4.427a1.621 1.621 0 0 0 1.588 0zM14.3 7.147l-1.82-3.482a.542.542 0 0 0-.96 0L3.53 17.984z',
      },
    ],
  },
  {
    id: 'tools',
    title: 'Tools',
    description: 'Daily design, version control, API verification, and shipping utilities.',
    items: [
      {
        name: 'VS Code',
        color: '#007ACC',
        usage: 'Primary editor for frontend, backend, and debugging workflows.',
        path: 'M23.15 2.587L18.21.21a1.494 1.494 0 0 0-1.705.29l-9.46 8.63-4.12-3.128a.999.999 0 0 0-1.276.057L.327 7.261A1 1 0 0 0 .326 8.74L3.899 12 .326 15.26a1 1 0 0 0 .001 1.479L1.65 17.94a.999.999 0 0 0 1.276.057l4.12-3.128 9.46 8.63a1.492 1.492 0 0 0 1.704.29l4.942-2.377A1.5 1.5 0 0 0 24 20.06V3.939a1.5 1.5 0 0 0-.85-1.352zm-5.146 14.861L10.826 12l7.178-5.448v10.896z',
      },
      {
        name: 'Git',
        color: '#F05032',
        usage: 'Branching, code history tracking, and clean release management.',
        path: 'M23.546 10.93L13.067.452c-.604-.603-1.582-.603-2.188 0L8.708 2.627l2.76 2.76c.645-.215 1.379-.07 1.889.441.516.515.658 1.258.438 1.9l2.658 2.66c.645-.223 1.387-.078 1.9.435.721.72.721 1.884 0 2.604-.719.719-1.881.719-2.6 0-.539-.541-.674-1.337-.404-1.996L12.86 8.955v6.525c.176.086.342.203.488.348.713.721.713 1.883 0 2.6-.719.721-1.889.721-2.609 0-.719-.719-.719-1.879 0-2.598.182-.18.387-.316.605-.406V8.835c-.217-.091-.424-.222-.6-.401-.545-.545-.676-1.342-.396-2.009L7.636 3.7.45 10.881c-.6.605-.6 1.584 0 2.189l10.48 10.477c.604.604 1.582.604 2.186 0l10.43-10.43c.605-.603.605-1.582 0-2.187',
      },
      {
        name: 'GitHub',
        color: '#181717',
        usage: 'Remote repositories, pull request reviews, and issue tracking.',
        path: 'M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12',
      },
      {
        name: 'Figma',
        color: '#F24E1E',
        usage: 'UI wireframes, interactive prototypes, and responsive screen specs.',
        path: 'M15.852 8.981h-4.588V0h4.588c2.476 0 4.49 2.014 4.49 4.49s-2.014 4.491-4.49 4.491zM12.735 7.51h3.117c1.665 0 3.019-1.355 3.019-3.019s-1.355-3.019-3.019-3.019h-3.117V7.51zm0 1.471H8.148c-2.476 0-4.49-2.014-4.49-4.49S5.672 0 8.148 0h4.588v8.981zm-4.587-7.51c-1.665 0-3.019 1.355-3.019 3.019s1.355 3.019 3.019 3.019h3.117V1.471H8.148zm4.587 15.019H8.148c-2.476 0-4.49-2.014-4.49-4.49s2.014-4.49 4.49-4.49h4.588v8.98zM8.148 8.981c-1.665 0-3.019 1.355-3.019 3.019s1.355 3.019 3.019 3.019h3.117V8.981H8.148zM8.172 24c-2.489 0-4.515-2.014-4.515-4.49s2.014-4.49 4.49-4.49h4.588v4.441c0 2.503-2.047 4.539-4.563 4.539zm-.024-7.51a3.023 3.023 0 0 0-3.019 3.019c0 1.665 1.365 3.019 3.044 3.019 1.705 0 3.093-1.376 3.093-3.068v-2.97H8.148zm7.704 0h-.098c-2.476 0-4.49-2.014-4.49-4.49s2.014-4.49 4.49-4.49h.098c2.476 0 4.49 2.014 4.49 4.49s-2.014 4.49-4.49 4.49zm-.097-7.509c-1.665 0-3.019 1.355-3.019 3.019s1.355 3.019 3.019 3.019h.098c1.665 0 3.019-1.355 3.019-3.019s-1.355-3.019-3.019-3.019h-.098z',
      },
      {
        name: 'Postman',
        color: '#FF6C37',
        usage: 'Endpoint verification, payload testing, and courier API integration.',
        path: 'M13.527.099C6.955-.744.942 3.9.099 10.473c-.843 6.572 3.8 12.584 10.373 13.428 6.573.843 12.587-3.801 13.428-10.374C24.744 6.955 20.101.943 13.527.099zm2.471 7.485a.855.855 0 0 0-.593.25l-4.453 4.453-.307-.307-.643-.643c4.389-4.376 5.18-4.418 5.996-3.753zm-4.863 4.861l4.44-4.44a.62.62 0 1 1 .847.903l-4.442 4.442-.845-.905zm.861 1.665c.14-.094.287-.199.433-.312l.014.015 3.249-3.25a.621.621 0 0 1 .163.588c-.265.915-1.106 1.547-2.063 1.547a2.14 2.14 0 0 1-.827-.166l-.969.578zm-4.633 3.74a.84.84 0 0 1-1.188-1.188l3.54-3.54 1.188 1.188-3.54 3.54zm10.398-4.274l-1.576 1.577a3.22 3.22 0 0 1-3.178.795l-1.356 1.356a1.91 1.91 0 0 1-2.703-2.703l1.357-1.356a3.22 3.22 0 0 1 .796-3.178l1.575-1.576a1.694 1.694 0 0 1 2.396 0l2.689 2.689a1.694 1.694 0 0 1 0 2.4z',
      },
      {
        name: 'Cloudinary',
        color: '#3448C5',
        usage: 'Image optimization, asset delivery CDN, and automated media uploads.',
        path: 'M19.35 10.04A7.49 7.49 0 0 0 12 4C9.11 4 6.6 5.64 5.35 8.04A5.994 5.994 0 0 0 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96z',
      },
      {
        name: 'Antigravity',
        color: '#005CE6',
        usage: 'AI-assisted engineering workflows, refactoring, and UI QA.',
        path: 'M12 2L3.5 21h3.6l1.9-4.4h6l1.9 4.4h3.6L12 2zm0 6.1l2.1 5.3H9.9L12 8.1z',
      },
    ],
  },
];

// Single source of truth feeding the Hero marquee.
export const MARQUEE_TECH_ITEMS = TECH_STACK_GROUPS.flatMap((group) => group.items);

export const TEAM_MEMBERS = [
  {
    name: 'Faiz Ul Hassan',
    initials: 'FH',
    role: 'Frontend Developer, UI/UX Designer',
    image: '',
    imageAlt: 'Portrait of Faiz Ul Hassan, Frontend Developer and UI/UX Designer',
    linkedin: '',
    github: '',
  },
  {
    name: 'Abdul Sami',
    initials: 'AS',
    role: 'Backend Developer, AI Engineer',
    image: '',
    imageAlt: 'Portrait of Abdul Sami, Backend Developer and AI Engineer',
    linkedin: '',
    github: '',
  },
];

export const ABOUT_PRINCIPLES = [
  {
    number: '01',
    title: 'Direct communication',
    description: 'You speak directly with the developers planning and building your product.',
  },
  {
    number: '02',
    title: 'Built around your workflow',
    description:
      'Custom interfaces, databases, and integrations shaped around how your business operates.',
  },
  {
    number: '03',
    title: 'Support after launch',
    description:
      'We stay available after deployment for updates, fixes, and follow-on improvements.',
  },
];

export const FAQ_ITEMS = [
  {
    id: 'what-we-build',
    question: 'What do you build?',
    answer:
      'We build websites, custom web applications, e-commerce stores, UI/UX designs, AI automations, and AI-assisted software tailored to business workflows.',
  },
  {
    id: 'how-project-starts',
    question: 'How does a project start?',
    answer:
      'Send us a short overview of what you need through the contact form or WhatsApp. We review the scope with you, clarify requirements, and agree on deliverables before starting.',
  },
  {
    id: 'typical-timeline',
    question: 'How long does a typical project take?',
    answer:
      'It depends on scope and integrations. A smaller website or focused tool typically takes a few weeks, while a medium custom web application or e-commerce system usually takes several weeks to a couple of months.',
  },
  {
    id: 'international-clients',
    question: 'Do you work with international clients?',
    answer:
      'Yes. We are based in Lahore, Pakistan, and work with clients both in Pakistan and internationally.',
  },
  {
    id: 'post-launch-support',
    question: 'Do you support the project after launch?',
    answer:
      'Yes. After deployment, we remain available for bug fixes, maintenance, and new features as your needs change.',
  },
  {
    id: 'communication',
    question: 'How do we communicate and share progress?',
    answer:
      'We share regular updates and live staging previews via email and WhatsApp so you can review each part of the build as it comes together.',
  },
];
