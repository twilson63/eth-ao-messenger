# Project Request Protocol: Custom Tags Feature

## Project Overview

### Purpose
Enhance the Ethereum-AO Bridge application's user interface to allow users to add custom name-value tag pairs to their messages, providing greater flexibility and metadata capabilities for AO process interactions.

### Core Problem
Currently, messages sent to AO processes only include hardcoded tags (Action and From-Ethereum). Users need the ability to add custom tags for:
- Process-specific parameters
- Custom metadata
- Dynamic routing information
- Application-specific data
- Enhanced message categorization

### Target Users
- Developers testing AO processes with specific tag requirements
- Power users needing custom metadata
- Applications requiring dynamic tag configuration
- Users interacting with multiple process types

## Technical Requirements

### Functional Requirements
1. **Tag Management UI**: Interface for adding, editing, and removing custom tags
2. **Tag Validation**: Ensure tag names and values are valid
3. **Tag Persistence**: Optional saving of frequently used tags
4. **Dynamic Tag List**: Variable number of tags per message
5. **Default Tags**: Maintain existing Action and From-Ethereum tags

### Non-Functional Requirements
- **Usability**: Intuitive tag management without cluttering UI
- **Performance**: No degradation with multiple tags
- **Validation**: Prevent invalid tag formats
- **Compatibility**: Maintain backward compatibility
- **Accessibility**: Keyboard navigation for tag management

### Technical Constraints
- Must work within monolithic App.tsx structure (Solution 1)
- Cannot break existing message sending functionality
- Must integrate with current Tailwind CSS styling
- Should maintain responsive design

## Proposed Solutions

### Solution 1: Inline Tag Editor
**Implementation**: Add tag input fields directly in the message form

**Architecture**:
```typescript
interface Tag {
  name: string;
  value: string;
}

interface MessageState {
  // ... existing fields
  customTags: Tag[];
}
```

**UI Design**:
- Add "+" button below message textarea
- Each tag appears as inline name/value inputs
- "Remove" button for each tag
- Tags displayed as badges when added

**Pros**:
- Simple, integrated design
- Minimal UI changes
- Easy to understand
- Quick to implement
- Fits monolithic structure well

**Cons**:
- Can clutter the form with many tags
- Limited space for long values
- No tag templates or presets
- Basic validation only

### Solution 2: Modal Tag Manager
**Implementation**: Separate modal dialog for tag management

**Architecture**:
```typescript
interface TagModalState {
  isOpen: boolean;
  tempTags: Tag[];
}

// Separate modal component within App.tsx
```

**UI Design**:
- "Manage Tags" button opens modal
- Table/list view of tags in modal
- Bulk operations support
- Tag count badge on main form

**Pros**:
- Clean main interface
- Better for many tags
- Advanced features possible
- Better organization
- Can add tag templates

**Cons**:
- Extra click to manage tags
- More complex implementation
- Context switching for users
- Harder to see tags while typing message

### Solution 3: Accordion Tag Section
**Implementation**: Collapsible section for tag management

**Architecture**:
```typescript
interface TagSectionState {
  isExpanded: boolean;
  tags: Tag[];
  showPresets: boolean;
}
```

**UI Design**:
- Expandable "Custom Tags" section
- Tag list with add/edit/delete
- Preset tags dropdown
- Import/export functionality

**Pros**:
- Balance of visibility and space
- Progressive disclosure
- Room for advanced features
- Maintains form context
- Good for power users

**Cons**:
- More complex state management
- Requires animation/transition
- May confuse new users
- Additional UI complexity

## Recommended Solution

**Selected: Solution 1 - Inline Tag Editor**

### Justification
1. **Consistency**: Aligns with monolithic architecture philosophy
2. **Simplicity**: Easiest for users to understand and use
3. **Speed**: Fastest to implement and test
4. **Visibility**: Tags always visible while composing message
5. **Mobile-friendly**: Works well on all screen sizes
6. **Maintenance**: Simpler code means easier debugging

### Enhanced Features for Solution 1
- Tag validation with error messages
- Duplicate tag prevention
- Common tag suggestions
- Keyboard shortcuts (Tab to add new tag)
- Local storage for frequently used tags

## Implementation Steps

### Phase 1: Core Tag Functionality (Day 1-2)
1. **Update State Structure**
   - Add customTags array to MessageState
   - Create Tag interface
   - Initialize with empty array

2. **Build Tag UI Components**
   - Tag input row component
   - Add tag button
   - Remove tag button
   - Tag display badges

3. **Implement Tag Logic**
   - Add tag function
   - Remove tag function
   - Update tag function
   - Validation logic

### Phase 2: Integration (Day 2-3)
1. **Message Integration**
   - Merge custom tags with default tags
   - Update sendMessage function
   - Clear tags after sending

2. **UI Integration**
   - Position tag section in form
   - Style with Tailwind CSS
   - Responsive design adjustments

### Phase 3: Enhancements (Day 3-4)
1. **Validation & Error Handling**
   - Tag name validation (no spaces, special chars)
   - Duplicate detection
   - Empty value prevention
   - Error message display

2. **User Experience**
   - Keyboard navigation
   - Focus management
   - Loading states
   - Success feedback

### Phase 4: Advanced Features (Day 4-5)
1. **Tag Suggestions**
   - Common AO tags dropdown
   - Auto-complete functionality
   - Recent tags history

2. **Persistence**
   - Save frequently used tags
   - Tag templates
   - Import/export tags

## Success Criteria

### Functional Success
- ✅ Users can add unlimited custom tags
- ✅ Tags are included in sent messages
- ✅ Tag validation prevents invalid entries
- ✅ Tags can be edited and removed
- ✅ UI remains responsive with multiple tags

### Technical Success
- ✅ No breaking changes to existing code
- ✅ TypeScript types properly defined
- ✅ No performance degradation
- ✅ Clean integration with monolithic structure
- ✅ Maintains build size under 5MB

### User Experience Success
- ✅ Intuitive tag management without instructions
- ✅ Clear visual feedback for all actions
- ✅ Mobile-responsive tag interface
- ✅ Keyboard accessible
- ✅ No UI clutter with 0-10 tags

## Risk Mitigation

### Technical Risks
- **Risk**: State management complexity in monolithic component
  - **Mitigation**: Use reducer pattern if state becomes complex

- **Risk**: Performance with many tags
  - **Mitigation**: Implement tag limit (e.g., 20 tags max)

- **Risk**: Invalid tag formats breaking AO messages
  - **Mitigation**: Strict validation and sanitization

### UX Risks
- **Risk**: Cluttered interface with many tags
  - **Mitigation**: Scrollable tag area with max height

- **Risk**: Users confused about tag purpose
  - **Mitigation**: Help text and examples

## Implementation Details

### State Structure
```typescript
interface Tag {
  id: string; // Unique identifier for React keys
  name: string;
  value: string;
}

interface MessageState {
  processId: string;
  content: string;
  customTags: Tag[];
  sending: boolean;
  result: string | null;
  error: string | null;
}
```

### Key Functions
```typescript
const addTag = () => {
  const newTag: Tag = {
    id: Date.now().toString(),
    name: '',
    value: ''
  };
  setMessageState(prev => ({
    ...prev,
    customTags: [...prev.customTags, newTag]
  }));
};

const updateTag = (id: string, field: 'name' | 'value', value: string) => {
  setMessageState(prev => ({
    ...prev,
    customTags: prev.customTags.map(tag =>
      tag.id === id ? { ...tag, [field]: value } : tag
    )
  }));
};

const removeTag = (id: string) => {
  setMessageState(prev => ({
    ...prev,
    customTags: prev.customTags.filter(tag => tag.id !== id)
  }));
};
```

### UI Component Structure
```tsx
<div className="space-y-2">
  <label className="block text-sm font-medium mb-2">
    Custom Tags (Optional)
  </label>
  
  {messageState.customTags.map(tag => (
    <div key={tag.id} className="flex gap-2">
      <input
        type="text"
        placeholder="Tag name"
        value={tag.name}
        onChange={(e) => updateTag(tag.id, 'name', e.target.value)}
        className="flex-1 px-3 py-2 bg-gray-700 rounded"
      />
      <input
        type="text"
        placeholder="Tag value"
        value={tag.value}
        onChange={(e) => updateTag(tag.id, 'value', e.target.value)}
        className="flex-1 px-3 py-2 bg-gray-700 rounded"
      />
      <button
        onClick={() => removeTag(tag.id)}
        className="px-3 py-2 bg-red-600 rounded"
      >
        Remove
      </button>
    </div>
  ))}
  
  <button
    onClick={addTag}
    className="w-full py-2 bg-blue-600 rounded"
  >
    + Add Tag
  </button>
</div>
```

## Testing Strategy

### Unit Testing
- Tag addition/removal logic
- Validation functions
- State updates

### Integration Testing
- Tags included in message payload
- Default tags preserved
- Clear tags after send

### User Testing
- Add multiple tags workflow
- Edit existing tags
- Remove tags
- Send message with tags

## Deliverables

1. **Updated App.tsx** with tag functionality
2. **Updated Types** for Tag interface
3. **Documentation Updates** in README
4. **Testing Checklist** for QA
5. **User Guide** for tag feature

## Timeline

- **Day 1-2**: Core implementation
- **Day 2-3**: Integration and styling
- **Day 3-4**: Validation and UX
- **Day 4-5**: Advanced features and testing
- **Total**: 5 days

## Next Steps

1. Review and approve PRP
2. Create feature branch
3. Implement Solution 1 (Inline Tag Editor)
4. Test with real AO processes
5. Document tag usage examples
6. Deploy updated version

## Conclusion

The Custom Tags Feature will significantly enhance the Ethereum-AO Bridge application's flexibility, allowing users to send more sophisticated messages to AO processes. The inline tag editor approach maintains the simplicity of the monolithic architecture while providing powerful functionality for advanced users.