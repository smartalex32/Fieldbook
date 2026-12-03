const gofUrl = 'https://www.informit.com/store/design-patterns-elements-of-reusable-object-oriented-9780201633610';

export const gof = (section) => ({
  label: `PAT-01 · Gamma, Helm, Johnson and Vlissides · Design Patterns (1994) · ${section}`,
  url: gofUrl,
});

export const patterns = {
  Repository: { label: 'PAT-02 · Fowler · Repository', url: 'https://martinfowler.com/eaaCatalog/repository.html' },
  unitOfWork: { label: 'PAT-02 · Fowler · Unit of Work', url: 'https://martinfowler.com/eaaCatalog/unitOfWork.html' },
  mapper: { label: 'PAT-02 · Fowler · Data Mapper', url: 'https://martinfowler.com/eaaCatalog/dataMapper.html' },
  mvc: { label: 'PAT-02 · Fowler · Model View Controller', url: 'https://martinfowler.com/eaaCatalog/modelViewController.html' },
  dto: { label: 'PAT-02 · Fowler · Data Transfer Object', url: 'https://martinfowler.com/eaaCatalog/dataTransferObject.html' },
  domain: { label: 'PAT-02 · Fowler · Domain Model', url: 'https://martinfowler.com/eaaCatalog/domainModel.html' },
  service: { label: 'PAT-02 · Fowler · Service Layer', url: 'https://martinfowler.com/eaaCatalog/serviceLayer.html' },
};

export const refactoring = (label, slug) => ({
  label: `PAT-03 · Fowler · ${label}`,
  url: `https://refactoring.com/catalog${slug ? '/' + slug + '.html' : '/'}`,
});
export const anemicModel = { label: 'PAT-03 · Fowler · Anemic Domain Model', url: 'https://martinfowler.com/bliki/AnemicDomainModel.html' };

export const java = (section) => ({
  label: `PAT-04 · Bloch · Effective Java, 3rd ed. · ${section}`,
  url: 'https://www.informit.com/store/effective-java-9780134685991',
});

export const ts = {
  compatibility: { label: 'PAT-05 · TypeScript Handbook · Type Compatibility', url: 'https://www.typescriptlang.org/docs/handbook/type-compatibility.html' },
  narrowing: { label: 'PAT-05 · TypeScript Handbook · Narrowing, Discriminated unions and Exhaustiveness checking', url: 'https://www.typescriptlang.org/docs/handbook/2/narrowing.html' },
};

export const compound = { label: 'PAT-06 · Patterns.dev · Compound Pattern', url: 'https://www.patterns.dev/react/compound-pattern/' };
export const depth = { label: 'PAT-07 · Ousterhout · A Philosophy of Software Design, 2nd ed., Chs. 4–5', url: 'https://web.stanford.edu/~ouster/cgi-bin/book.php' };
export const injection = { label: 'PAT-08 · Fowler · Inversion of Control Containers and the Dependency Injection Pattern', url: 'https://martinfowler.com/articles/injection.html' };
export const substitution = { label: 'PAT-09 · Liskov and Wing · A Behavioral Notion of Subtyping, §§1–3', url: 'https://www.cs.tufts.edu/~nr/cs257/archive/barbara-liskov/behavioral-subtyping.pdf' };
export const javaSwitch = { label: 'PAT-10 · Oracle · Java 21 Language Updates, Pattern Matching for switch', url: 'https://docs.oracle.com/en/java/javase/21/language/pattern-matching-switch.html' };
export const stateSharing = { label: 'PAT-11 · React · Sharing State Between Components', url: 'https://react.dev/learn/sharing-state-between-components' };
export const reducer = { label: 'PAT-11 · React · Extracting State Logic into a Reducer', url: 'https://react.dev/learn/extracting-state-logic-into-a-reducer' };
export const mvvm = { label: 'PAT-12 · Microsoft · Model–View–ViewModel', url: 'https://learn.microsoft.com/en-us/dotnet/architecture/maui/mvvm' };
export const uml = { label: 'PAT-13 · OMG UML 2.5.1 · §§7, 9, 11 and 17', url: 'https://www.omg.org/spec/UML/2.5.1/' };
export const solid = { label: 'PAT-14 · Robert C. Martin · Solid Relevance', url: 'https://blog.cleancoder.com/uncle-bob/2020/10/18/Solid-Relevance.html' };
