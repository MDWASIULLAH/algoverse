"""Deterministic concept curriculum. Edges point prerequisite -> dependent."""
import networkx as nx

SPECS = [
 ('variables','Variables',[],'Store and update a named value.'),
 ('data-types','Data types',['variables'],'Choose a representation for a value.'),
 ('conditions','Conditional logic',['data-types'],'Branch on a Boolean condition.'),
 ('loops','Loops',['conditions'],'Repeat while maintaining a termination condition.'),
 ('functions','Functions',['variables'],'Separate inputs, outputs and local state.'),
 ('arrays','Arrays',['variables','data-types'],'Store an ordered sequence.'),
 ('indexing','Array indexing',['arrays','conditions'],'Access zero-based positions safely.'),
 ('boundaries','Boundary conditions',['indexing','conditions'],'Handle empty ranges and endpoints.'),
 ('strings','Strings',['arrays'],'Process a sequence of characters.'),
 ('complexity','Time complexity',['loops'],'Count growth in operations as input grows.'),
 ('recursion','Recursion',['functions','conditions'],'Reduce a problem toward a base case.'),
 ('sorting','Sorting',['arrays','loops'],'Order values with a comparison rule.'),
 ('sorted-input','Sorted input',['sorting'],'Understand the monotonic ordering required by search.'),
 ('binary-search','Binary search',['boundaries','sorted-input','complexity'],'Shrink a sorted search interval.'),
 ('stack','Stack',['arrays'],'Use last-in, first-out operations.'),
 ('queue','Queue',['arrays'],'Use first-in, first-out operations.'),
 ('linked-list','Linked list',['variables','functions'],'Connect nodes using references.'),
 ('trees','Trees',['linked-list','recursion'],'Represent hierarchical relationships.'),
 ('graphs','Graphs',['arrays','linked-list'],'Represent vertices and edges.'),
 ('bfs','BFS',['queue','graphs'],'Explore vertices in distance layers.'),
 ('dfs','DFS',['stack','graphs'],'Explore a branch before backtracking; an explicit stack is used here.'),
 ('state','State representation',['arrays','functions'],'Identify sufficient information for a subproblem.'),
 ('dp','Dynamic programming',['recursion','state'],'Reuse results for repeated subproblems.'),
]
LABS={'arrays':'array','indexing':'array','boundaries':'array','binary-search':'binary-search','stack':'stack','queue':'queue','recursion':'call-stack','graphs':'graph','bfs':'graph','dfs':'graph','trees':'tree','linked-list':'linked-list'}
CONCEPTS={i:dict(id=i,name=n,prerequisites=p,description=d,category='Foundations' if k<9 else 'Algorithms',lesson=d+' Predict the next operation, then check the invariant.',lab=LABS.get(i),estimated_minutes=10) for k,(i,n,p,d) in enumerate(SPECS)}
GRAPH=nx.DiGraph()
GRAPH.add_nodes_from(CONCEPTS)
GRAPH.add_edges_from((p,c) for c,v in CONCEPTS.items() for p in v['prerequisites'])
if not nx.is_directed_acyclic_graph(GRAPH): raise ValueError('Concept graph contains a cycle')
ORDER=list(nx.lexicographical_topological_sort(GRAPH))
# Original, paired questions: same concepts and difficulty; different input/examples.
QUESTIONS={
 'indexing': [('For a zero-based array of length 5, what is its last valid index?', ['4','5','1'],0),('For a zero-based array of length 8, what is its last valid index?', ['8','7','0'],1)],
 'boundaries':[('An empty array has how many valid indices?', ['1','0','2'],1),('For an array of length 3, which index is invalid?', ['2','0','3'],2)],
 'binary-search':[('Sorted [2,4,6,8,10], low=0 high=4. What is floor((low+high)/2)?',['2','3','4'],0),('Sorted [1,3,5,7,9,11,13], low=0 high=6. What is mid?',['2','3','6'],1)],
 'stack':[('Push 2, push 7, pop. What is returned?',['2','7','0'],1),('Push 3, push 9, pop. What remains at the top?',['9','0','3'],2)],
 'queue':[('Enqueue 2, enqueue 7, dequeue. What is returned?',['2','7','0'],0),('Enqueue 4, enqueue 8, dequeue. What remains at the front?',['4','8','0'],1)],
 'recursion':[('Which prevents unbounded recursive calls?',['A base case reached by progress','A larger input','A global variable'],0),('f(n) calls f(n-1). Which base case terminates for positive n?',['n increases','n == 0','n never changes'],1)],
}
for i,c in CONCEPTS.items():
 if i not in QUESTIONS:
  QUESTIONS[i]=[(f'Which statement describes {c["name"]}?',[c['description'],'Every operation always takes constant time.','No input conditions are needed.'],0),(f'Choose the valid learning objective for {c["name"]}.',['Ignore all input boundaries.',c['description'],'Always repeat the same operation forever.'],1)]
